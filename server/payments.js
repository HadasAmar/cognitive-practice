// Card payments for the subscription, through SUMIT's hosted page (server/sumit.js). Card details never reach us.
//
// POST /api/subscription/checkout          → a "pending" order, and the address of SUMIT's payment page
// POST /api/subscription/checkout/confirm  → after coming back from SUMIT: checks the payment against SUMIT
// POST /api/payments/sumit/ipn              → SUMIT's notice. Open to the world, so it is only a hint to check.
// Every 5 minutes, open orders are checked too, for someone who paid and closed the page.
//
// The "payments" collection: { userId, customerId, amount, status: pending|paid|granted, paymentId, documentId,
// paidAt, startsAt, endsAt, createdAt }. A payment opens the subscription only after SUMIT confirms it is valid,
// for this account's SUMIT customer and for the full amount, and each payment opens it once (unique paymentId).
const express = require("express");
const { ObjectId } = require("mongodb");
const { hasSubscription, publicUser, requireVerifiedUser, appUrl, AuthError } = require("./auth");
const { allow } = require("./security");
const { sendSubscriptionOpened } = require("./mail");
const { nextEnd, SUBSCRIPTION_DAYS } = require("./subscription");
const sumit = require("./sumit");

// What is charged, in shekels. Also written in app.js (SUBSCRIPTION_PRICE) and in server/pages.js (terms).
const PRICE = 49.9;
// A test purchase for 1 ₪, for the one account named in PAYMENT_TEST_EMAIL. Not in the code, so nobody else gets it.
const TEST_PRICE = 1;
const TIME_ZONE = "Asia/Jerusalem";
const HOUR_MS = 3600 * 1000;
// SUMIT's API quota is small (a few hundred calls a month), so nothing here runs on a timer. SUMIT is asked only when
// someone opens a payment page, comes back from it, when SUMIT's notice names a payment, or when the admin opens
// the payments screen. The lists from SUMIT are kept for 10 minutes.
const SUMIT_CACHE_MS = 10 * 60 * 1000;
let lastSettle = 0; // the last time open orders were checked against SUMIT's list (settleOpen)
let declinedCache = null; // { at, payments }: declined payments, for the admin screen
const noticed = new Map(); // payment id → when a notice about it was checked
// A payment page expires after an hour. A wider window also covers time the server was down.
const LOOKBACK_MS = 3 * 24 * HOUR_MS;
const MAX_OPEN_PER_HOUR = 5;

const checkoutOpen = () => sumit.sumitConfigured();

function priceFor(user) {
  const tester = String(process.env.PAYMENT_TEST_EMAIL || "").trim().toLowerCase();
  return tester && user.email === tester ? TEST_PRICE : PRICE;
}

// Where SUMIT sends its notice. Locally there is no public address, and the scheduled check does the work.
function ipnUrl(req) {
  const base = appUrl(req).replace(/\/$/, "");
  return base.startsWith("https://") ? `${base}/api/payments/sumit/ipn` : undefined;
}

const until = (date) => date.toLocaleDateString("he-IL", { timeZone: TIME_ZONE, day: "numeric", month: "long", year: "numeric" });

function payments(db) {
  const orders = db.collection("payments");
  const users = db.collection("users");
  const messages = db.collection("messages");

  const matches = (order, payment) => payment.ValidPayment === true
    && payment.CustomerID === order.customerId
    && Math.abs(payment.Amount - order.amount) < 0.005
    && (payment.Currency === 0 || payment.Currency === "ILS");

  // Opens the subscription of a paid order. Safe to run again: it never extends twice.
  async function grant(order) {
    await users.updateOne(
      { _id: order.userId, $nor: [{ "subscription.endsAt": { $gte: order.endsAt } }] },
      { $set: { subscription: { startsAt: order.startsAt, endsAt: order.endsAt } }, $unset: { subscriptionRequestedAt: "" } },
    );
    const first = await orders.updateOne({ _id: order._id, status: "paid" }, { $set: { status: "granted" } });
    // A request sent by hand before paying is done now.
    await messages.updateMany({ userId: order.userId, kind: "subscription", handled: { $ne: true } }, { $set: { handled: true } });
    const user = await users.findOne({ _id: order.userId });
    if (!user) return console.error(`[payments] payment ${order.paymentId} belongs to a deleted account`);
    if (!first.modifiedCount) return;
    sendSubscriptionOpened(user.email, user.name, until(user.subscription.endsAt))
      .catch((error) => console.error("subscription mail failed:", error.message));
  }

  // True when this payment was matched to this order and the subscription opened.
  async function settle(order, payment) {
    if (!matches(order, payment)) return false;
    const user = await users.findOne({ _id: order.userId });
    const now = new Date();
    const running = user && hasSubscription(user);
    try {
      const paid = await orders.findOneAndUpdate(
        { _id: order._id, status: "pending" },
        { $set: {
          status: "paid", paymentId: payment.ID, paidAt: now,
          ...(payment.DocumentID ? { documentId: payment.DocumentID } : {}),
          startsAt: running ? user.subscription.startsAt : now,
          endsAt: user ? nextEnd(user, now) : new Date(now.getTime() + SUBSCRIPTION_DAYS * 24 * HOUR_MS),
        } },
        { returnDocument: "after" },
      );
      if (!paid) return false;
      console.log(`[payments] payment ${payment.ID} verified, order ${paid._id}`);
      await grant(paid);
      return true;
    } catch (error) {
      // This payment was already matched to another order.
      if (error.code === 11000) return false;
      throw error;
    }
  }

  const openOrders = (filter = {}) => orders
    .find({ ...filter, status: "pending", createdAt: { $gt: new Date(Date.now() - LOOKBACK_MS) } })
    .sort({ createdAt: -1 })
    .toArray();

  async function settleFromList(list) {
    if (!list.length) return 0;
    const found = await sumit.listPayments(new Date(Math.min(...list.map((order) => order.createdAt.getTime()))));
    let settled = 0;
    for (const order of list) {
      for (const payment of found) {
        if (await settle(order, payment)) {
          settled += 1;
          break;
        }
      }
    }
    return settled;
  }

  async function finishPaid(filter = {}) {
    for (const order of await orders.find({ ...filter, status: "paid" }).toArray()) await grant(order);
  }

  async function start(req, user) {
    const recent = await orders.countDocuments({ userId: user._id, status: "pending", createdAt: { $gt: new Date(Date.now() - HOUR_MS) } });
    if (recent >= MAX_OPEN_PER_HOUR) throw new AuthError("too_many_requests", 429);
    // The SUMIT customer is kept on the earlier order: one call fewer.
    const previous = await orders.findOne({ userId: user._id }, { sort: { createdAt: -1 }, projection: { customerId: 1 } });
    const customerId = previous?.customerId ?? await sumit.resolveCustomer({ id: String(user._id), name: user.name, email: user.email });
    const order = { userId: user._id, customerId, amount: priceFor(user), status: "pending", createdAt: new Date() };
    const { insertedId } = await orders.insertOne(order);
    if (order.amount !== PRICE) console.warn(`[payments] test purchase of ${order.amount} ₪ for ${user.email}`);
    const back = `${appUrl(req)}/?payment=`;
    return sumit.beginPayment({
      customerId,
      orderId: String(insertedId),
      amount: order.amount,
      item: "TestTay - מנוי",
      description: `מנוי ל־${SUBSCRIPTION_DAYS} יום, תשלום חד־פעמי`,
      header: "TestTay",
      email: user.email,
      successUrl: `${back}success`,
      cancelUrl: `${back}cancel`,
      ipnUrl: ipnUrl(req),
    });
  }

  // After coming back from SUMIT: one payments/get for this payment. The id comes from the address, so it is only a hint.
  // SUMIT not answering is an error (the browser tries again); SUMIT saying there is no such payment opens nothing.
  async function confirm(userId, paymentId) {
    await finishPaid({ userId });
    if (!paymentId) return;
    const list = await openOrders({ userId });
    if (!list.length) return;
    const payment = await sumit.getPayment(paymentId).catch((error) => {
      if (error instanceof sumit.SumitUnavailable) throw error;
      return null;
    });
    if (payment) for (const order of list) if (await settle(order, payment)) return;
  }

  // Payments of someone who closed the page before coming back, whose notice did not arrive. Runs when the admin opens
  // the payments screen (paymentsOverview), at most every 10 minutes, and only while an order is open.
  async function settleOpen() {
    if (!checkoutOpen()) return 0;
    await finishPaid();
    if (Date.now() - lastSettle < SUMIT_CACHE_MS) return 0;
    const list = await openOrders();
    if (!list.length) return 0;
    lastSettle = Date.now();
    return settleFromList(list);
  }

  // SUMIT's notice. Its content is not verified: the payment id is checked with payments/get, once per payment, and
  // only while some order is open. Without an id it does nothing.
  async function notice(paymentId) {
    if (!checkoutOpen() || !paymentId) return;
    const now = Date.now();
    for (const [id, at] of noticed) if (now - at > SUMIT_CACHE_MS) noticed.delete(id);
    if (noticed.has(paymentId)) return;
    if (!(await orders.findOne({ status: "pending", createdAt: { $gt: new Date(now - LOOKBACK_MS) } }, { projection: { _id: 1 } }))) return;
    noticed.set(paymentId, now);
    const payment = await sumit.getPayment(paymentId).catch(() => null);
    if (!payment) return console.warn(`[payments] notice about payment ${paymentId}, which SUMIT does not know`);
    for (const order of await openOrders({ customerId: payment.CustomerID })) if (await settle(order, payment)) return;
  }

  return { start, confirm, notice, settleOpen };
}

// /api/subscription/checkout
function checkoutRouter(db, service) {
  const router = express.Router();
  const users = db.collection("users");

  router.get("/", (_req, res) => res.json({ available: checkoutOpen() }));

  router.post("/", requireVerifiedUser, async (req, res) => {
    if (!checkoutOpen()) throw new AuthError("checkout_unavailable", 503);
    const { user } = req;
    if (hasSubscription(user)) throw new AuthError("already_subscribed", 409);
    if (!allow(`checkout:${user._id}`, 12, 60 * 1000)) throw new AuthError("too_many_requests", 429);
    try {
      res.status(201).json({ url: await service.start(req, user) });
    } catch (error) {
      if (error instanceof AuthError) throw error;
      console.error("[payments] opening a payment failed:", error.message);
      throw new AuthError("checkout_failed", 502);
    }
  });

  router.post("/confirm", requireVerifiedUser, async (req, res) => {
    if (!checkoutOpen()) throw new AuthError("checkout_unavailable", 503);
    if (!allow(`confirm:${req.user._id}`, 12, 60 * 1000)) throw new AuthError("too_many_requests", 429);
    const raw = Number(req.body?.paymentId);
    try {
      await service.confirm(req.user._id, Number.isSafeInteger(raw) && raw > 0 ? raw : undefined);
    } catch (error) {
      console.error("[payments] checking a payment failed:", error.message);
      throw new AuthError("checkout_failed", 502);
    }
    res.json({ user: publicUser(await users.findOne({ _id: req.user._id })) });
  });

  return router;
}

// /api/payments/sumit: SUMIT's notices. No sign-in, so what they say only starts a check.
const ID_KEYS = new Set(["paymentid", "og-paymentid", "id"]);
function paymentIdOf(...sources) {
  for (const source of sources) {
    if (!source || typeof source !== "object") continue;
    for (const [key, value] of Object.entries(source)) {
      const id = Number(value);
      if (ID_KEYS.has(key.toLowerCase()) && Number.isSafeInteger(id) && id > 0) return id;
    }
  }
  return undefined;
}

function ipnRouter(service) {
  const router = express.Router();
  router.use(express.urlencoded({ extended: false, limit: "64kb" }), express.json({ limit: "64kb" }));
  router.post("/ipn", async (req, res) => {
    // Per address, and for everyone together, so a flood never becomes a flood of calls to SUMIT.
    if (!allow(`ipn:${req.ip}`, 30, 60 * 1000) || !allow("ipn:all", 30, 60 * 60 * 1000)) return res.status(429).json({ error: "too_many_requests" });
    const paymentId = paymentIdOf(req.body, req.body?.Data, req.body?.Payment, req.query);
    console.log(`[payments] notice from SUMIT${paymentId ? ` about payment ${paymentId}` : " without a payment id"}`);
    try {
      await service.notice(paymentId);
    } catch (error) {
      // The scheduled check will finish it, so SUMIT is not asked to send again.
      console.error("[payments] handling a notice failed:", error.message);
    }
    res.json({ ok: true });
  });
  return router;
}

// For the admin area: payments, declined attempts (from SUMIT), checkouts left halfway, and who is subscribed now.
async function paymentsOverview(db) {
  const DAY_MS = 24 * HOUR_MS;
  // Payments of someone who closed the page before coming back (at most every 10 minutes, only while an order is open).
  await payments(db).settleOpen()
    .then((settled) => { if (settled) console.log(`[payments] ${settled} payments completed`); })
    .catch((error) => console.error("[payments] check of open orders failed:", error.message));
  const now = Date.now();
  const orders = await db.collection("payments").find().sort({ createdAt: -1 }).limit(1000).toArray();
  const ids = [...new Set(orders.map((order) => String(order.userId)))].map((id) => new ObjectId(id));
  const [orderUsers, subscribers] = await Promise.all([
    db.collection("users").find({ _id: { $in: ids } }, { projection: { name: 1, email: 1 } }).toArray(),
    db.collection("users").find({ "subscription.endsAt": { $gt: new Date() } }, { projection: { name: 1, email: 1, subscription: 1 } }).toArray(),
  ]);
  const people = new Map([...orderUsers, ...subscribers].map((user) => [String(user._id), { name: user.name || "", email: user.email || "" }]));
  const person = (id) => people.get(String(id)) || { name: "חשבון שנמחק", email: "" };

  const rows = orders.map((order) => ({
    id: String(order._id),
    userId: String(order.userId),
    ...person(order.userId),
    amount: order.amount,
    state: order.status === "granted" ? "paid" : order.status === "paid" ? "granting" : now - order.createdAt.getTime() < HOUR_MS ? "open" : "abandoned",
    createdAt: order.createdAt,
    paidAt: order.paidAt || null,
    endsAt: order.endsAt || null,
    paymentId: order.paymentId || null,
    documentId: order.documentId || null,
  }));
  const paid = rows.filter((row) => row.state === "paid" || row.state === "granting");
  const payers = new Set(paid.map((row) => row.userId));

  // Declined payments live only in SUMIT. Only our own customers' are shown.
  const customers = new Map();
  for (const order of orders) if (!customers.has(order.customerId)) customers.set(order.customerId, order.userId);
  let failed = [];
  let failedError = false;
  if (checkoutOpen() && customers.size) {
    try {
      if (!declinedCache || now - declinedCache.at > SUMIT_CACHE_MS) {
        declinedCache = { at: now, payments: await sumit.listPayments(new Date(now - 90 * DAY_MS), false) };
      }
      failed = declinedCache.payments
        .filter((payment) => customers.has(payment.CustomerID))
        .map((payment) => ({
          paymentId: payment.ID,
          date: payment.Date || null,
          ...person(customers.get(payment.CustomerID)),
          amount: payment.Amount,
          reason: String(payment.StatusDescription || "").trim() || "לא צוינה סיבה",
        }))
        .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
    } catch (error) {
      failedError = true;
      console.error("[admin] loading declined payments from SUMIT failed:", error.message);
    }
  }

  const month = (date) => new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, year: "numeric", month: "2-digit" }).format(new Date(date));
  const thisMonth = month(new Date());
  const sum = (list) => Math.round(list.reduce((total, row) => total + row.amount, 0) * 100) / 100;
  const recent = (date) => date && now - new Date(date).getTime() < 30 * DAY_MS;

  return {
    available: checkoutOpen(),
    summary: {
      revenueTotal: sum(paid),
      revenueMonth: sum(paid.filter((row) => month(row.paidAt) === thisMonth)),
      paymentsCount: paid.length,
      subscribers: subscribers.length,
      failed30: failed.filter((row) => recent(row.date)).length,
      abandoned30: rows.filter((row) => row.state === "abandoned" && recent(row.createdAt) && !payers.has(row.userId)).length,
    },
    orders: rows,
    failed,
    failedError,
    subscribers: subscribers
      .map((user) => {
        const last = paid.find((row) => row.userId === String(user._id));
        return {
          userId: String(user._id),
          name: user.name || "",
          email: user.email || "",
          endsAt: user.subscription.endsAt,
          source: last ? "card" : "manual",
          lastPaidAt: last?.paidAt || null,
        };
      })
      .sort((a, b) => a.endsAt - b.endsAt),
  };
}

module.exports = { payments, checkoutRouter, ipnRouter, paymentsOverview, PRICE };
