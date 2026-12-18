// Passwords, random tokens and a small in-memory rate limiter.
const crypto = require("crypto");
const { promisify } = require("util");

const scrypt = promisify(crypto.scrypt);
const SCRYPT = { N: 16384, r: 8, p: 1 };
const KEY_LENGTH = 64;

async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const key = await scrypt(password, salt, KEY_LENGTH, SCRYPT);
  return `scrypt$${salt.toString("base64")}$${key.toString("base64")}`;
}

// Always does the full scrypt work, so a missing account takes as long as a wrong password.
const DUMMY_HASH = `scrypt$${Buffer.alloc(16).toString("base64")}$${Buffer.alloc(KEY_LENGTH).toString("base64")}`;

async function verifyPassword(password, stored) {
  const [alg, saltB64, keyB64] = String(stored || DUMMY_HASH).split("$");
  if (alg !== "scrypt" || !saltB64 || !keyB64) return false;
  const expected = Buffer.from(keyB64, "base64");
  const actual = await scrypt(password, Buffer.from(saltB64, "base64"), expected.length, SCRYPT);
  return Boolean(stored) && crypto.timingSafeEqual(actual, expected);
}

function newToken() {
  return crypto.randomBytes(32).toString("base64url");
}

// Only hashes of tokens are stored, so a database leak does not hand out live links or sessions.
function hashToken(token) {
  return crypto.createHash("sha256").update(String(token)).digest("hex");
}

const buckets = new Map();

// True while `key` is under `max` hits in the last `windowMs`.
function allow(key, max, windowMs) {
  const now = Date.now();
  const hits = (buckets.get(key) || []).filter((time) => now - time < windowMs);
  if (hits.length >= max) {
    buckets.set(key, hits);
    return false;
  }
  hits.push(now);
  buckets.set(key, hits);
  return true;
}

setInterval(() => {
  const now = Date.now();
  for (const [key, hits] of buckets) {
    if (!hits.some((time) => now - time < 60 * 60 * 1000)) buckets.delete(key);
  }
}, 10 * 60 * 1000).unref();

module.exports = { hashPassword, verifyPassword, newToken, hashToken, allow };
