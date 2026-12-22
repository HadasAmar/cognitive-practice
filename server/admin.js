// The admin area: /admin (the files in admin/) and /api/admin. Both open only for an account with role: "admin".
// The role is set by hand in MongoDB (users → role: "admin"), and nothing here can give it or take it away.
const path = require("path");
const express = require("express");
const { ObjectId } = require("mongodb");
const { AuthError, isAdmin, hasSubscription, currentAge, issueToken, sendVerifyEmail, appUrl, RESET_HOURS } = require("./auth");
const { sendReset, sendSubscriptionOpened, mailConfigured } = require("./mail");
const { nextEnd, SUBSCRIPTION_DAYS } = require("./subscription");
const { listTopics } = require("./topics");
const { paymentsOverview } = require("./payments");
const { deviceRows, MAX_DEVICES } = require("./devices");
const { demoTotals } = require("./demo");
const { visitReport } = require("./visits");

const FILES = path.join(__dirname, "..", "admin");
const TIME_ZONE = "Asia/Jerusalem";
const DAY_MS = 24 * 3600 * 1000;
const CHART_DAYS = 30;
const PAGE_SIZE = 25;
const RECENT_ROUNDS = 30;
// A round is a practice or a whole exam. A topic's score also counts its part inside full exams.
const ROUND_KINDS = ["practice", "exam"];
const TOPIC_KINDS = ["practice", "exam-part"];

const since = (days) => new Date(Date.now() - days * DAY_MS).toISOString();
const round = (value) => (value === null || value === undefined ? null : Math.round(value));
const pageOf = (value) => Math.min(Math.max(Number.parseInt(value, 10) || 1, 1), 10000);
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function requireAdmin(req, res, next) {
  if (!req.user) return res.status(401).json({ error: "not_signed_in" });
  if (!isAdmin(req.user)) return res.status(403).json({ error: "not_admin" });
  next();
}

// The page itself. Anyone else lands on the site, as if there were nothing here.
function adminPages() {
  const router = express.Router();
  const file = (name) => (req, res) => {
    res.set("Cache-Control", "no-store");
    if (!isAdmin(req.user)) return res.redirect("/");
    res.sendFile(path.join(FILES, name));
  };
  router.get("/", file("index.html"));
  router.get("/admin.js", file("admin.js"));
  router.get("/admin.css", file("admin.css"));
  return router;
}

// What the admin sees of an account. Never the password hash or the Google id.
function userRow(user, stats) {
  return {
    id: String(user._id),
    name: user.name || "",
    email: user.email || "",
    age: currentAge(user),
    createdAt: user.createdAt || null,
    verified: Boolean(user.emailVerified),
    google: Boolean(user.googleSub),
    password: Boolean(user.passwordHash),
    admin: user.role === "admin",
    blocked: Boolean(user.blocked),
    subscribed: hasSubscription(user),
    subscriptionEndsAt: user.subscription?.endsAt || null,
    subscriptionRequestedAt: user.subscriptionRequestedAt || null,
    devicesRequestedAt: user.devicesRequestedAt || null,
    rounds: stats?.rounds || 0,
    average: round(stats?.average),
    lastRound: stats?.lastRound || null,
  };
}

function messageRow(message) {
  return {
    id: String(message._id),
    name: message.name || "",
    email: message.email || "",
    message: message.message || "",
    phone: message.phone || "",
    subscription: message.kind === "subscription",
    devices: message.kind === "devices",
    userId: message.userId ? String(message.userId) : null,
    createdAt: message.createdAt || null,
    handled: Boolean(message.handled),
  };
}

const STATS_LOOKUP = {
  $lookup: {
    from: "attempts",
    localField: "_id",
    foreignField: "userId",
    pipeline: [
      { $match: { kind: { $in: ROUND_KINDS } } },
      { $group: { _id: null, rounds: { $sum: 1 }, average: { $avg: "$percent" }, lastRound: { $max: "$at" } } },
    ],
    as: "stats",
  },
};

// Functions, because "still running" depends on the moment of the request.
const USER_FILTERS = {
  all: () => ({}),
  subscribed: () => ({ "subscription.endsAt": { $gt: new Date() } }),
  verified: () => ({ emailVerified: true, blocked: { $ne: true } }),
  waiting: () => ({ emailVerified: { $ne: true }, blocked: { $ne: true } }),
  blocked: () => ({ blocked: true }),
};

const USER_SORTS = {
  new: { sort: { createdAt: -1, _id: -1 } },
  name: { sort: { name: 1, _id: 1 } },
  active: { sort: { "stats.lastRound": -1, _id: -1 }, byStats: true },
  rounds: { sort: { "stats.rounds": -1, _id: -1 }, byStats: true },
};

const pick = (table, key, fallback) => (Object.hasOwn(table, key) ? table[key] : table[fallback]);

// The last `length` calendar days in Israel, oldest first, as YYYY-MM-DD.
function chartDays(length = CHART_DAYS) {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(new Date());
  const end = Date.parse(`${today}T00:00:00Z`);
  return Array.from({ length }, (_, index) =>
    new Date(end - (length - 1 - index) * DAY_MS).toISOString().slice(0, 10));
}

const VISIT_RANGES = { 7: 7, 30: 30, 90: 90 };

async function topicStats(attempts, match) {
  const rows = await attempts.aggregate([
    { $match: { ...match, kind: { $in: TOPIC_KINDS } } },
    {
      $group: {
        _id: "$sectionId",
        rounds: { $sum: 1 },
        users: { $addToSet: "$userId" },
        average: { $avg: "$percent" },
        seconds: { $avg: "$seconds" },
        lastRound: { $max: "$at" },
      },
    },
  ]).toArray();
  const byId = new Map(rows.map((row) => [row._id, row]));
  return listTopics().map(({ id, title }) => {
    const row = byId.get(id);
    return {
      id,
      title,
      rounds: row?.rounds || 0,
      users: row?.users.length || 0,
      average: round(row?.average),
      seconds: round(row?.seconds),
      lastRound: row?.lastRound || null,
    };
  });
}

// Hardest first; topics nobody practiced come last.
const hardestFirst = (a, b) => (a.average ?? 101) - (b.average ?? 101) || b.rounds - a.rounds;

function adminRouter(db) {
  const router = express.Router();
  const users = db.collection("users");
  const attempts = db.collection("attempts");
  const seen = db.collection("seen");
  const messages = db.collection("messages");
  const sessions = db.collection("sessions");
  const tokens = db.collection("tokens");

  router.use(requireAdmin, (_req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
  });

  async function findUser(id) {
    const user = ObjectId.isValid(id) ? await users.findOne({ _id: new ObjectId(id) }) : null;
    if (!user) throw new AuthError("user_not_found", 404);
    return user;
  }

  // Admin accounts (your own too) are safe from blocking, signing out and deleting here.
  async function findRegularUser(id) {
    const user = await findUser(id);
    if (user.role === "admin") throw new AuthError("admin_protected", 403);
    return user;
  }

  async function mail(send) {
    try {
      await send();
    } catch (error) {
      console.error("admin mail failed:", error.message);
      throw new AuthError("mail_failed", 502);
    }
    // Without SMTP settings the email is only printed to the server's log.
    return { ok: true, sent: mailConfigured };
  }

  router.get("/overview", async (_req, res) => {
    const week = since(7);
    const days = chartDays();
    const [total, joined, weekRows, openMessages, lastMessage, dayRows, recent, topics, demoMonth, demoAll] = await Promise.all([
      users.countDocuments(),
      users.countDocuments({ createdAt: { $gte: new Date(week) } }),
      attempts.aggregate([
        { $match: { at: { $gte: week }, kind: { $in: ROUND_KINDS } } },
        { $group: { _id: "$userId", rounds: { $sum: 1 }, percent: { $sum: "$percent" } } },
        { $group: { _id: null, users: { $sum: 1 }, rounds: { $sum: "$rounds" }, percent: { $sum: "$percent" } } },
      ]).next(),
      messages.countDocuments({ handled: { $ne: true } }),
      messages.findOne({ handled: { $ne: true } }, { sort: { createdAt: -1 }, projection: { createdAt: 1 } }),
      attempts.aggregate([
        { $match: { at: { $gte: since(CHART_DAYS + 1) }, kind: { $in: ROUND_KINDS } } },
        {
          $group: {
            _id: { $dateToString: { date: { $convert: { input: "$at", to: "date", onError: null, onNull: null } }, format: "%Y-%m-%d", timezone: TIME_ZONE } },
            rounds: { $sum: 1 },
            users: { $addToSet: "$userId" },
          },
        },
      ]).toArray(),
      users.find().sort({ createdAt: -1 }).limit(5).toArray(),
      topicStats(attempts, { at: { $gte: since(CHART_DAYS) } }),
      demoTotals(db, days[0]),
      demoTotals(db),
    ]);
    const byDay = new Map(dayRows.map((row) => [row._id, row]));
    res.json({
      users: { total, joined },
      week: {
        users: weekRows?.users || 0,
        rounds: weekRows?.rounds || 0,
        average: weekRows ? round(weekRows.percent / weekRows.rounds) : null,
      },
      messages: { open: openMessages, last: lastMessage?.createdAt || null },
      demo: { month: demoMonth, all: demoAll },
      days: days.map((day) => ({ day, rounds: byDay.get(day)?.rounds || 0, users: byDay.get(day)?.users.length || 0 })),
      recentUsers: recent.map((user) => userRow(user)),
      hardTopics: topics.filter((topic) => topic.rounds).sort(hardestFirst).slice(0, 5),
    });
  });

  router.get("/users", async (req, res) => {
    const page = pageOf(req.query.page);
    const query = String(req.query.q || "").trim().slice(0, 100);
    const match = pick(USER_FILTERS, String(req.query.filter), "all")();
    if (query) {
      const pattern = { $regex: escapeRegex(query), $options: "i" };
      match.$or = [{ name: pattern }, { email: pattern }];
    }
    const { sort, byStats } = pick(USER_SORTS, String(req.query.sort), "new");
    const slice = [{ $sort: sort }, { $skip: (page - 1) * PAGE_SIZE }, { $limit: PAGE_SIZE }];
    const stats = [STATS_LOOKUP, { $set: { stats: { $first: "$stats" } } }];
    const [total, rows] = await Promise.all([
      users.countDocuments(match),
      users.aggregate(
        [{ $match: match }, ...(byStats ? [...stats, ...slice] : [...slice, ...stats])],
        { collation: { locale: "he" } },
      ).toArray(),
    ]);
    res.json({ total, page, pageSize: PAGE_SIZE, rows: rows.map((user) => userRow(user, user.stats)) });
  });

  router.get("/users/:id", async (req, res) => {
    const user = await findUser(req.params.id);
    const userId = user._id;
    const [stats, exams, topics, recent, devices, sent] = await Promise.all([
      attempts.aggregate([{ $match: { userId, kind: { $in: ROUND_KINDS } } }, STATS_LOOKUP.$lookup.pipeline[1]]).next(),
      attempts.countDocuments({ userId, kind: "exam" }),
      topicStats(attempts, { userId }),
      attempts.find({ userId, kind: { $in: ROUND_KINDS } }).sort({ at: -1 }).limit(RECENT_ROUNDS).toArray(),
      // Only the working session: the ones it replaced are signed out.
      sessions.countDocuments({ userId, expiresAt: { $gt: new Date() }, ...(user.sessionId ? { _id: user.sessionId } : {}) }),
      messages.find({ userId }).sort({ createdAt: -1 }).limit(20).toArray(),
    ]);
    const titles = new Map(listTopics().map((topic) => [topic.id, topic.title]));
    res.json({
      user: { ...userRow(user, stats), exams, devices, deviceList: deviceRows(user), maxDevices: MAX_DEVICES },
      topics: topics.filter((topic) => topic.rounds).sort((a, b) => b.rounds - a.rounds),
      recent: recent.map((row) => ({
        kind: row.kind,
        title: titles.get(row.sectionId) || null,
        percent: row.percent,
        correct: row.correct,
        total: row.total,
        seconds: row.seconds,
        at: row.at,
      })),
      messages: sent.map(messageRow),
    });
  });

  router.post("/users/:id/send-verification", async (req, res) => {
    const user = await findUser(req.params.id);
    if (user.emailVerified) throw new AuthError("already_verified", 409);
    if (user.blocked) throw new AuthError("user_blocked", 409);
    res.json(await mail(() => sendVerifyEmail(db, req, user)));
  });

  // For someone whose email never arrived: confirms the address without the link.
  router.post("/users/:id/verify", async (req, res) => {
    const user = await findUser(req.params.id);
    await users.updateOne({ _id: user._id }, { $set: { emailVerified: true } });
    await tokens.deleteMany({ userId: user._id, type: "verify" });
    res.json({ ok: true });
  });

  router.post("/users/:id/send-reset", async (req, res) => {
    const user = await findUser(req.params.id);
    if (user.blocked) throw new AuthError("user_blocked", 409);
    res.json(await mail(async () => {
      const token = await issueToken(db, user._id, "reset", RESET_HOURS);
      await sendReset(user.email, `${appUrl(req)}/reset?token=${token}`);
    }));
  });

  // Opened by hand, after the payment arrived: 90 days from today, or 90 more on top of a subscription that still runs.
  router.post("/users/:id/subscription", async (req, res) => {
    const user = await findUser(req.params.id);
    if (user.blocked) throw new AuthError("user_blocked", 409);
    const now = new Date();
    const endsAt = nextEnd(user, now);
    const startsAt = hasSubscription(user) ? user.subscription.startsAt : now;
    // Matches only the end date we read, so a double click never adds 180 days.
    const result = await users.updateOne(
      { _id: user._id, "subscription.endsAt": user.subscription?.endsAt ?? null },
      { $set: { subscription: { startsAt, endsAt } }, $unset: { subscriptionRequestedAt: "" } },
    );
    if (!result.matchedCount) throw new AuthError("subscription_changed", 409);
    await messages.updateMany({ userId: user._id, kind: "subscription" }, { $set: { handled: true } });
    const until = endsAt.toLocaleDateString("he-IL", { timeZone: TIME_ZONE, day: "numeric", month: "long", year: "numeric" });
    // The subscription is open even if this email fails.
    const mailed = await sendSubscriptionOpened(user.email, user.name, until).then(() => mailConfigured, (error) => {
      console.error("subscription mail failed:", error.message);
      return false;
    });
    res.json({ ok: true, endsAt, days: SUBSCRIPTION_DAYS, mailed });
  });

  // Ends now. The practice history stays.
  router.delete("/users/:id/subscription", async (req, res) => {
    const user = await findUser(req.params.id);
    if (hasSubscription(user)) await users.updateOne({ _id: user._id }, { $set: { "subscription.endsAt": new Date() } });
    res.json({ ok: true });
  });

  // Frees all of her places. The device she uses now takes its place back at its next request, and every other one
  // at its next sign-in, up to three again. Also closes her request for it.
  router.delete("/users/:id/devices", async (req, res) => {
    const user = await findUser(req.params.id);
    await users.updateOne({ _id: user._id }, { $set: { devices: [] }, $unset: { devicesRequestedAt: "" } });
    await messages.updateMany({ userId: user._id, kind: "devices" }, { $set: { handled: true } });
    res.json({ ok: true });
  });

  router.post("/users/:id/sign-out", async (req, res) => {
    const user = await findRegularUser(req.params.id);
    await sessions.deleteMany({ userId: user._id });
    res.json({ ok: true });
  });

  router.post("/users/:id/block", async (req, res) => {
    const user = await findRegularUser(req.params.id);
    if (req.body?.blocked === true) {
      await users.updateOne({ _id: user._id }, { $set: { blocked: true } });
      await Promise.all([sessions.deleteMany({ userId: user._id }), tokens.deleteMany({ userId: user._id })]);
    } else {
      await users.updateOne({ _id: user._id }, { $unset: { blocked: "" } });
    }
    res.json({ ok: true });
  });

  router.delete("/users/:id/history", async (req, res) => {
    const user = await findRegularUser(req.params.id);
    await Promise.all([attempts.deleteMany({ userId: user._id }), seen.deleteMany({ userId: user._id })]);
    res.json({ ok: true });
  });

  // The account goes last, so if something fails in the middle it is still there to delete again.
  router.delete("/users/:id", async (req, res) => {
    const user = await findRegularUser(req.params.id);
    const userId = user._id;
    await Promise.all([sessions.deleteMany({ userId }), tokens.deleteMany({ userId })]);
    await Promise.all([attempts.deleteMany({ userId }), seen.deleteMany({ userId })]);
    await messages.updateMany({ userId }, { $set: { userId: null } });
    await users.deleteOne({ _id: userId });
    res.json({ ok: true });
  });

  // Payments, declined attempts, checkouts left halfway and subscribers (server/payments.js).
  router.get("/payments", async (_req, res) => {
    res.json(await paymentsOverview(db));
  });

  // Visits to the site in the last 7, 30 or 90 days: each day, and where they came from (server/visits.js).
  router.get("/visits", async (req, res) => {
    const days = chartDays(pick(VISIT_RANGES, req.query.range, "30"));
    const report = await visitReport(db, days[0]);
    res.json({
      days: days.map((day) => ({ day, visits: report.byDay.get(day)?.visits || 0, people: report.byDay.get(day)?.people || 0 })),
      visits: report.visits,
      people: report.people,
      sources: report.sources,
      devices: report.devices,
    });
  });

  router.get("/topics", async (req, res) => {
    const match = req.query.range === "all" ? {} : { at: { $gte: since(CHART_DAYS) } };
    res.json({ rows: (await topicStats(attempts, match)).sort(hardestFirst) });
  });

  router.get("/messages", async (req, res) => {
    const page = pageOf(req.query.page);
    const match = pick({ open: { handled: { $ne: true } }, handled: { handled: true }, all: {} }, String(req.query.filter), "open");
    const [total, open, rows] = await Promise.all([
      messages.countDocuments(match),
      messages.countDocuments({ handled: { $ne: true } }),
      messages.find(match).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE).toArray(),
    ]);
    res.json({ total, open, page, pageSize: PAGE_SIZE, rows: rows.map(messageRow) });
  });

  const messageId = (id) => {
    if (!ObjectId.isValid(id)) throw new AuthError("message_not_found", 404);
    return new ObjectId(id);
  };

  router.post("/messages/:id", async (req, res) => {
    const handled = req.body?.handled === true;
    const result = await messages.updateOne({ _id: messageId(req.params.id) }, { $set: { handled } });
    if (!result.matchedCount) throw new AuthError("message_not_found", 404);
    res.json({ ok: true });
  });

  router.delete("/messages/:id", async (req, res) => {
    await messages.deleteOne({ _id: messageId(req.params.id) });
    res.json({ ok: true });
  });

  return router;
}

module.exports = { adminRouter, adminPages };
