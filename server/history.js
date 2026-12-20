// Practice and exam history per signed-in user with a subscription.
const express = require("express");

const HISTORY_LIMIT = 200;
const MAX_ROWS_PER_SAVE = 50;
const KINDS = new Set(["practice", "exam", "exam-part"]);
const PART_FIELDS = ["sectionId", "correct", "answered", "total", "percent", "seconds"];

const num = (value) => (Number.isFinite(Number(value)) ? Number(value) : 0);
const text = (value, max = 40) => String(value ?? "").slice(0, max);

// Keeps only the fields the app writes, so the collection holds nothing unexpected.
function cleanRow(row) {
  if (!row || typeof row !== "object" || !KINDS.has(row.kind)) return null;
  const at = new Date(row.at);
  if (!Number.isFinite(num(row.id)) || Number.isNaN(at.getTime())) return null;
  const clean = {
    id: num(row.id),
    kind: row.kind,
    sectionId: text(row.sectionId),
    level: text(row.level, 10),
    correct: num(row.correct),
    answered: num(row.answered),
    total: num(row.total),
    percent: num(row.percent),
    seconds: num(row.seconds),
    at: at.toISOString(),
  };
  if (Array.isArray(row.parts)) {
    clean.parts = row.parts.slice(0, 20).map((part) => Object.fromEntries(
      PART_FIELDS.map((key) => [key, key === "sectionId" ? text(part?.[key]) : num(part?.[key])]),
    ));
  }
  return clean;
}

function historyRouter(db) {
  const router = express.Router();
  const attempts = db.collection("attempts");

  router.get("/", async (req, res) => {
    const [rows, practiced] = await Promise.all([
      attempts
        .find({ userId: req.user._id }, { projection: { _id: 0, userId: 0 } })
        .sort({ at: -1 })
        .limit(HISTORY_LIMIT)
        .toArray(),
      // Every topic with a practice round, however old: the full exam opens once all of them are here.
      attempts.distinct("sectionId", { userId: req.user._id, kind: "practice" }),
    ]);
    res.json({ rows: rows.reverse(), practiced });
  });

  // Adds rows; a row already saved (same id) is left as is.
  router.post("/", async (req, res) => {
    const rows = (Array.isArray(req.body.rows) ? req.body.rows : []).slice(0, MAX_ROWS_PER_SAVE).map(cleanRow).filter(Boolean);
    if (rows.length) {
      await attempts.bulkWrite(rows.map((row) => ({
        updateOne: {
          filter: { userId: req.user._id, id: row.id },
          update: { $setOnInsert: { ...row, userId: req.user._id } },
          upsert: true,
        },
      })), { ordered: false });
    }
    res.json({ saved: rows.length });
  });

  router.delete("/", async (req, res) => {
    await Promise.all([
      attempts.deleteMany({ userId: req.user._id }),
      db.collection("seen").deleteMany({ userId: req.user._id }),
    ]);
    res.json({ ok: true });
  });

  return router;
}

module.exports = { historyRouter };
