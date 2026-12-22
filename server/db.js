// MongoDB connection and indexes.
const { MongoClient } = require("mongodb");

async function connect() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("חסרה מחרוזת החיבור ל־MongoDB: הוסיפי MONGODB_URI לקובץ .env");
  }
  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db(process.env.MONGODB_DB || "cognitive-practice");

  await Promise.all([
    db.collection("users").createIndex({ email: 1 }, { unique: true }),
    db.collection("users").createIndex(
      { googleSub: 1 },
      { unique: true, partialFilterExpression: { googleSub: { $type: "string" } } },
    ),
    // Expired sessions and links are removed by MongoDB itself.
    db.collection("sessions").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    db.collection("sessions").createIndex({ userId: 1 }),
    db.collection("tokens").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    db.collection("tokens").createIndex({ userId: 1, type: 1 }),
    db.collection("attempts").createIndex({ userId: 1, id: 1 }, { unique: true }),
    db.collection("attempts").createIndex({ userId: 1, at: -1 }),
    // One document per user and topic (server/seen.js).
    db.collection("seen").createIndex({ userId: 1, sectionId: 1 }, { unique: true }),
    // For the admin area.
    db.collection("attempts").createIndex({ at: -1 }),
    db.collection("messages").createIndex({ createdAt: -1 }),
    // One counter document per day for the sample exam (server/demo.js).
    db.collection("demo_stats").createIndex({ day: 1 }, { unique: true }),
    // One counter document per day for visits to the site (server/visits.js).
    db.collection("visit_stats").createIndex({ day: 1 }, { unique: true }),
    db.collection("messages").createIndex({ userId: 1, createdAt: -1 }),
    // Card payments (server/payments.js): one payment opens one subscription.
    db.collection("payments").createIndex(
      { paymentId: 1 },
      { unique: true, partialFilterExpression: { paymentId: { $type: "number" } } },
    ),
    db.collection("payments").createIndex({ userId: 1, status: 1, createdAt: -1 }),
    db.collection("payments").createIndex({ status: 1, createdAt: -1 }),
  ]);

  return { client, db };
}

module.exports = { connect };
