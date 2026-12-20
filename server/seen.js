// Which questions each user has already met, so the next draw can prefer new ones.
// One small document per user and topic, not one per question:
//   { userId, sectionId, keys: ["1x9k2fa", …], updatedAt }   (keys: oldest first, the latest last)
// The unique index { userId, sectionId } (server/db.js) serves both the read and the writes.
const express = require("express");
const { listTopics } = require("./topics");

const KEYS_LIMIT = 400; // more than the largest topic holds
const MAX_KEYS_PER_SAVE = 100;
const KEY = /^[0-9a-z]{1,8}$/;

// { sectionId: [keys] } from the page → only known topics and well-formed, unique keys.
function cleanSeen(seen) {
  if (!seen || typeof seen !== "object" || Array.isArray(seen)) return [];
  return listTopics()
    .filter(({ id }) => Object.hasOwn(seen, id) && Array.isArray(seen[id]))
    .map(({ id }) => ({
      sectionId: id,
      keys: [...new Set(seen[id].slice(-MAX_KEYS_PER_SAVE).filter((key) => typeof key === "string" && KEY.test(key)))],
    }))
    .filter(({ keys }) => keys.length);
}

// Moves the new keys to the end of the list, in one atomic step. Sending the same keys twice changes nothing.
function markSeen(userId, { sectionId, keys }) {
  return {
    updateOne: {
      filter: { userId, sectionId },
      update: [{
        $set: {
          keys: {
            $slice: [{
              $concatArrays: [
                { $filter: { input: { $ifNull: ["$keys", []] }, as: "key", cond: { $not: { $in: ["$$key", keys] } } } },
                keys,
              ],
            }, -KEYS_LIMIT],
          },
          updatedAt: "$$NOW",
        },
      }],
      upsert: true,
    },
  };
}

function seenRouter(db) {
  const router = express.Router();
  const seen = db.collection("seen");

  router.get("/", async (req, res) => {
    const rows = await seen.find({ userId: req.user._id }, { projection: { _id: 0, sectionId: 1, keys: 1 } }).toArray();
    res.json({ seen: Object.fromEntries(rows.map((row) => [row.sectionId, row.keys])) });
  });

  router.post("/", async (req, res) => {
    const topics = cleanSeen(req.body?.seen);
    if (topics.length) await seen.bulkWrite(topics.map((topic) => markSeen(req.user._id, topic)), { ordered: false });
    res.json({ saved: topics.length });
  });

  return router;
}

module.exports = { seenRouter };
