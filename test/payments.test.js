// Card payments against a throwaway MongoDB and a pretend SUMIT. Needs a local mongod. Never touches the real database.
//   npm test
const assert = require("node:assert/strict");
const test = require("node:test");
const { spawn } = require("node:child_process");
const { mkdtemp, rm } = require("node:fs/promises");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { createServer } = require("node:net");
const { once } = require("node:events");

test("SUMIT checkout, notices and the admin overview", async (t) => {
  Object.assign(process.env, {
    DEV: "1", SMTP_HOST: "", SUMIT_COMPANY_ID: "", SUMIT_API_KEY: "", PAYMENT_TEST_EMAIL: "",
  });
  const dir = await mkdtemp(join(tmpdir(), "testtay-test-"));
  const probe = createServer().listen(0, "127.0.0.1");
  await once(probe, "listening");
  const mongoPort = probe.address().port;
  probe.close();
  const mongo = spawn("mongod", ["--dbpath", dir, "--bind_ip", "127.0.0.1", "--port", String(mongoPort), "--nounixsocket", "--logpath", join(dir, "mongo.log")]);
  const exited = once(mongo, "exit");
  process.env.MONGODB_URI = `mongodb://127.0.0.1:${mongoPort}`;
  process.env.MONGODB_DB = "testtay_test";

  const { connect } = require("../server/db");
  let connection;
  for (let i = 0; !connection; i += 1) {
    try { connection = await connect(); } catch (error) { if (i > 40) throw error; await new Promise((r) => setTimeout(r, 200)); }
  }
  const { client, db } = connection;
  const { createApp } = require("../server/index");
  const { payments } = require("../server/payments");
  const { hashToken } = require("../server/security");
  const service = payments(db);
  const server = createApp(db, service).listen(0, "127.0.0.1");
  await once(server, "listening");
  const base = `http://127.0.0.1:${server.address().port}`;
  const realFetch = globalThis.fetch;
  t.after(async () => {
    globalThis.fetch = realFetch;
    server.close();
    await client.close();
    mongo.kill();
    await exited;
    await rm(dir, { recursive: true, force: true });
  });

  // The pretend SUMIT.
  const sumitPayments = [];
  const customers = new Map();
  let redirect = {};
  let down = false;
  // SUMIT calls by endpoint: the quota there is small, so the test counts them.
  const calls = {};
  const count = (name) => calls[name] || 0;
  globalThis.fetch = async (input, init) => {
    const url = String(input);
    if (!url.startsWith("https://api.sumit.co.il/")) return realFetch(input, init);
    const name = url.replace("https://api.sumit.co.il/", "").replace(/\/$/, "");
    calls[name] = count(name) + 1;
    if (down) return new Response("", { status: 500 });
    const body = JSON.parse(String(init.body));
    assert.deepEqual(body.Credentials, { CompanyID: 123, APIKey: "test-key" });
    const ok = (Data) => Response.json({ Status: 0, Data });
    if (url.endsWith("/customers/create/")) {
      const key = body.Details.ExternalIdentifier;
      if (!customers.has(key)) customers.set(key, 1000 + customers.size);
      return ok({ CustomerID: customers.get(key) });
    }
    if (url.endsWith("/beginredirect/")) {
      redirect = body;
      return ok({ RedirectURL: "https://pay.sumit.test/page" });
    }
    if (url.endsWith("/payments/get/")) {
      const Payment = sumitPayments.find((p) => p.ID === body.PaymentID);
      return Payment ? ok({ Payment }) : Response.json({ Status: 1, UserErrorMessage: "not found" });
    }
    if (url.endsWith("/payments/list/")) return ok({ Payments: sumitPayments.filter((p) => p.ValidPayment === body.Valid), HasNextPage: false });
    throw new Error(`unexpected SUMIT call ${url}`);
  };

  const users = db.collection("users");
  async function account(name, extra = {}) {
    const email = `${name}@example.test`;
    const { insertedId } = await users.insertOne({ name, email, emailVerified: true, createdAt: new Date(), ...extra });
    const token = `${name}-token`;
    await db.collection("sessions").insertOne({ _id: hashToken(token), userId: insertedId, createdAt: new Date(), expiresAt: new Date(Date.now() + 86400000) });
    await users.updateOne({ _id: insertedId }, { $set: { sessionId: hashToken(token) } });
    return { id: insertedId, cookie: `cp_session=${token}`, customer: () => customers.get(`testtay-${insertedId}`) };
  }
  async function call(who, path, status, body) {
    const res = await realFetch(`${base}/api${path}`, {
      method: body ? "POST" : "GET",
      headers: { "Content-Type": "application/json", ...(who ? { Cookie: who.cookie } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    const json = await res.json();
    assert.equal(res.status, status, `${path}: ${res.status} ${json.error || ""}`);
    return json;
  }
  const pay = (ID, CustomerID, extra = {}) => sumitPayments.push({ ID, CustomerID, ValidPayment: true, Amount: 49.9, Currency: 0, ...extra });
  const endsAt = async (who) => (await users.findOne({ _id: who.id })).subscription?.endsAt || null;
  const about90Days = (date) => {
    const days = (new Date(date) - Date.now()) / 86400000;
    assert.ok(days > 89 && days < 91.1, `ends in ${days} days`);
  };
  const ipn = async (body, type = "application/x-www-form-urlencoded") => {
    const res = await realFetch(`${base}/api/payments/sumit/ipn`, { method: "POST", body, headers: { "Content-Type": type, Origin: "https://evil.test" } });
    assert.equal(res.status, 200);
  };

  const alice = await account("alice");
  const bob = await account("bob");
  const unverified = await account("carol", { emailVerified: false });
  const checkout = "/subscription/checkout";
  const confirm = `${checkout}/confirm`;

  // Without SUMIT keys there is no card payment, and the manual request still works.
  assert.equal((await call(alice, checkout, 200)).available, false);
  await call(alice, checkout, 503, {});
  process.env.SUMIT_COMPANY_ID = "123";
  process.env.SUMIT_API_KEY = "test-key";
  assert.equal((await call(alice, checkout, 200)).available, true);
  await call(null, checkout, 401, {});
  await call(unverified, checkout, 403, {});

  // The price is the server's, whatever the browser sends.
  assert.equal((await call(alice, checkout, 201, { amount: 1 })).url, "https://pay.sumit.test/page");
  assert.equal(redirect.Items[0].UnitPrice, 49.9);
  assert.equal(redirect.Items[0].Item.Name, "TestTay - מנוי");
  assert.equal(redirect.Customer.ID, alice.customer());
  assert.equal(redirect.RedirectURL, `${base}/?payment=success`);
  assert.equal(redirect.IPNURL, undefined, "no public address locally");
  await call(bob, checkout, 201, {});
  assert.ok(!("startScheduler" in service), "nothing asks SUMIT on a timer");
  // A second payment page reuses the SUMIT customer: one create call per account.
  assert.equal(count("accounting/customers/create"), 2);

  // Coming back without a payment id asks SUMIT nothing; with one, payments/get once and never payments/list.
  const before = { ...calls };
  await call(alice, confirm, 200, {});
  assert.deepEqual(calls, before);
  await call(alice, confirm, 200, { paymentId: 5 });
  assert.equal(count("billing/payments/get"), (before["billing/payments/get"] || 0) + 1);

  // Nothing opens without a valid, full, shekel payment of this account.
  assert.equal((await call(alice, confirm, 200, { paymentId: 5 })).user.access, false);
  pay(1, alice.customer(), { ValidPayment: false });
  pay(2, alice.customer(), { Amount: 1 });
  pay(3, alice.customer(), { Currency: 1 });
  for (const paymentId of [1, 2, 3]) assert.equal((await call(alice, confirm, 200, { paymentId })).user.access, false);
  pay(10, alice.customer());
  assert.equal((await call(bob, confirm, 200, { paymentId: 10 })).user.access, false, "Bob cannot use Alice's payment");

  down = true;
  await call(alice, confirm, 502, { paymentId: 10 });
  down = false;

  // Simultaneous confirmations open one period.
  await Promise.all([1, 2, 3].map(() => call(alice, confirm, 200, { paymentId: 10 })));
  const opened = await endsAt(alice);
  about90Days(opened);
  assert.equal((await users.findOne({ _id: alice.id })).subscriptionRequestedAt, undefined);
  await call(alice, checkout, 409, {});

  // A used payment never opens a second period.
  await users.updateOne({ _id: alice.id }, { $set: { "subscription.endsAt": new Date(0) } });
  await call(alice, checkout, 201, {});
  assert.equal((await call(alice, confirm, 200, { paymentId: 10 })).user.access, false);

  assert.equal(count("billing/payments/list"), 0, "coming back never lists payments");

  // Bob paid and closed the tab: the admin's check finds it, and not more than once in 10 minutes.
  pay(20, bob.customer());
  assert.equal(await service.settleOpen(), 1);
  about90Days(await endsAt(bob));
  assert.equal(count("billing/payments/list"), 1);
  assert.equal(await service.settleOpen(), 0);
  assert.equal(count("billing/payments/list"), 1);

  // A notice from SUMIT is only a hint: it opens nothing until SUMIT confirms the payment.
  const dana = await account("dana");
  await call(dana, checkout, 201, {});
  await ipn("PaymentID=999");
  await ipn(JSON.stringify({ PaymentID: 10 }), "application/json");
  assert.equal(await endsAt(dana), null);
  pay(40, dana.customer(), { DocumentID: 7 });
  await ipn("PaymentID=40");
  about90Days(await endsAt(dana));
  const order = await db.collection("payments").findOne({ paymentId: 40 });
  assert.equal(order.status, "granted");
  assert.equal(order.documentId, 7);
  // A repeated notice, or one without a payment id, asks SUMIT nothing; notices never list payments.
  const gets = count("billing/payments/get");
  await ipn("PaymentID=40");
  await ipn("Status=1");
  assert.equal(count("billing/payments/get"), gets);
  assert.equal(count("billing/payments/list"), 1);

  // Only the account in PAYMENT_TEST_EMAIL pays the test price.
  process.env.PAYMENT_TEST_EMAIL = "Tester@example.test";
  const tester = await account("tester");
  await call(tester, checkout, 201, {});
  assert.equal(redirect.Items[0].UnitPrice, 1);
  await call(alice, checkout, 201, {});
  assert.equal(redirect.Items[0].UnitPrice, 49.9);
  pay(60, tester.customer(), { Amount: 1 });
  assert.equal((await call(tester, confirm, 200, { paymentId: 60 })).user.access, true);
  process.env.PAYMENT_TEST_EMAIL = "";

  // Five open payment pages an hour.
  const eve = await account("eve");
  for (let i = 0; i < 5; i += 1) await call(eve, checkout, 201, {});
  await call(eve, checkout, 429, {});

  // The admin overview.
  const admin = await account("admin", { role: "admin" });
  await call(alice, "/admin/payments", 403);
  sumitPayments.push({ ID: 50, CustomerID: eve.customer(), ValidPayment: false, Amount: 49.9, Currency: 0, Date: new Date().toISOString(), StatusDescription: "כרטיס חסום" });
  sumitPayments.push({ ID: 51, CustomerID: 5555, ValidPayment: false, Amount: 10, Currency: 0 });
  const overview = await call(admin, "/admin/payments", 200);
  // Opening the screen again within 10 minutes asks SUMIT nothing.
  const lists = count("billing/payments/list");
  await call(admin, "/admin/payments", 200);
  assert.equal(count("billing/payments/list"), lists);
  const paidBy = overview.orders.filter((o) => o.state === "paid").map((o) => o.name).sort();
  assert.deepEqual(paidBy, ["alice", "bob", "dana", "tester"]);
  assert.equal(overview.summary.revenueTotal, 150.7);
  assert.equal(overview.summary.revenueMonth, 150.7);
  // Declined payments of our customers, newest first; the stranger's (customer 5555) is left out.
  assert.deepEqual(overview.failed.map((f) => [f.paymentId, f.name, f.reason]), [[50, "eve", "כרטיס חסום"], [1, "alice", "לא צוינה סיבה"]]);
  assert.ok(overview.orders.some((o) => o.name === "eve" && o.state === "open"));
  assert.deepEqual(overview.subscribers.map((s) => s.name).sort(), ["bob", "dana", "tester"]);

  // The practice code goes only to a running subscription; the public files never carry it.
  const practice = (who) => realFetch(`${base}/api/practice.js`, { headers: who ? { Cookie: who.cookie } : {} });
  assert.equal((await practice(null)).status, 401);
  assert.equal((await practice(unverified)).status, 403);
  assert.equal((await practice(eve)).status, 403);
  const granted = await practice(bob);
  assert.equal(granted.status, 200);
  assert.match(granted.headers.get("content-type"), /javascript/);
  assert.match(granted.headers.get("cache-control"), /private/);
  assert.match(await granted.text(), /window\.__tayPractice/);
  for (const file of ["questions.js", "computers.js", "extra-sections.js"]) {
    assert.equal((await realFetch(`${base}/${file}`)).status, 404, `${file} is public`);
  }
  const demo = await (await realFetch(`${base}/demo-bank.js`)).text();
  assert.match(demo, /^\/\/ Made by tools\/practice\.js/);
});
