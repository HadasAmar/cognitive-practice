// How many take the sample exam. Anonymous counters, one document for each day in Israel:
//   { day: "2026-12-22", started, finished, people }
// people: browsers that finished the sample exam for the first time (the page remembers it in localStorage).
// Nothing about the visitor is kept: no account, no address, no cookie.
const express = require("express");
const { allow } = require("./security");

const TIME_ZONE = "Asia/Jerusalem";
const HOUR_MS = 60 * 60 * 1000;
const PER_HOUR = 20; // real visitors do a few runs an hour; more from one address would only inflate the count

const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(new Date());

function demoRouter(db) {
  const stats = db.collection("demo_stats");
  const router = express.Router();

  router.post("/", async (req, res) => {
    const { event, first } = req.body || {};
    if (event !== "start" && event !== "finish") return res.status(400).json({ error: "bad_request" });
    if (allow(`demo:${event}:${req.ip}`, PER_HOUR, HOUR_MS)) {
      const inc = event === "start" ? { started: 1 } : { finished: 1, ...(first === true ? { people: 1 } : {}) };
      await stats.updateOne({ day: today() }, { $inc: inc }, { upsert: true });
    }
    res.json({ ok: true });
  });

  return router;
}

// Totals since a day (YYYY-MM-DD), or since the start when no day is given.
async function demoTotals(db, fromDay = null) {
  const row = await db.collection("demo_stats").aggregate([
    ...(fromDay ? [{ $match: { day: { $gte: fromDay } } }] : []),
    { $group: { _id: null, started: { $sum: "$started" }, finished: { $sum: "$finished" }, people: { $sum: "$people" } } },
  ]).next();
  return { started: row?.started || 0, finished: row?.finished || 0, people: row?.people || 0 };
}

module.exports = { demoRouter, demoTotals };
