// Up to three devices for each account, so one subscription is not shared between friends.
// A device is a browser: on its first sign-in it gets its own long-lived cookie (cp_device) with a random id, which stays
// after signing out. The account keeps only hashes: users.devices [{ id, name, firstSeen, lastSeen }].
// A fourth device cannot sign in. She can ask for a reset from there, and the admin clears the list (server/admin.js).
// Admin accounts have no limit. Private browsing or clearing the browser's data counts as a new device.
const { newToken, hashToken } = require("./security");

const DEVICE_COOKIE = "cp_device";
const MAX_DEVICES = 3;
const DEVICE_DAYS = 2 * 365;
const SEEN_EVERY_MS = 24 * 3600 * 1000;

function readDeviceCookie(req) {
  const header = req.headers.cookie || "";
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === DEVICE_COOKIE) return decodeURIComponent(rest.join("="));
  }
  return null;
}

// This browser's device id (a hash). A browser without one gets a new cookie now.
function deviceOf(req, res) {
  let token = readDeviceCookie(req);
  if (!token || token.length > 100) {
    token = newToken();
    res.cookie(DEVICE_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: req.secure,
      path: "/",
      maxAge: DEVICE_DAYS * 24 * 3600 * 1000,
    });
  }
  return hashToken(`device:${token}`);
}

// A short name for the admin area, such as "Chrome · Windows".
function deviceName(req) {
  const ua = String(req.headers["user-agent"] || "");
  const browser = /Edg\//.test(ua) ? "Edge"
    : /SamsungBrowser/.test(ua) ? "Samsung Internet"
      : /OPR\/|Opera/.test(ua) ? "Opera"
        : /Firefox\/|FxiOS/.test(ua) ? "Firefox"
          : /Chrome\/|CriOS/.test(ua) ? "Chrome"
            : /Safari\//.test(ua) ? "Safari" : "דפדפן אחר";
  const system = /iPhone/.test(ua) ? "iPhone"
    : /iPad/.test(ua) ? "iPad"
      : /Android/.test(ua) ? (/Mobile/.test(ua) ? "טלפון Android" : "טאבלט Android")
        : /Windows/.test(ua) ? "Windows"
          : /Mac OS X|Macintosh/.test(ua) ? "Mac"
            : /Linux/.test(ua) ? "Linux" : "";
  return system ? `${browser} · ${system}` : browser;
}

const knows = (user, deviceId) => (user.devices || []).find((device) => device.id === deviceId);

// True when this device may use the account: it is already on the list, or there is still room and it is added now.
// The update adds it only while there are fewer than three, so two sign-ins at once never make four.
async function claimDevice(db, req, user, deviceId) {
  if (user.role === "admin") return true;
  const users = db.collection("users");
  const now = new Date();
  const known = knows(user, deviceId);
  if (known) {
    if (!(now - new Date(known.lastSeen) < SEEN_EVERY_MS)) {
      await users.updateOne({ _id: user._id, "devices.id": deviceId }, { $set: { "devices.$.lastSeen": now } });
    }
    return true;
  }
  const added = await users.updateOne(
    { _id: user._id, "devices.id": { $ne: deviceId }, [`devices.${MAX_DEVICES - 1}`]: { $exists: false } },
    { $push: { devices: { id: deviceId, name: deviceName(req), firstSeen: now, lastSeen: now } } },
  );
  if (added.modifiedCount) return true;
  // Someone else may have added this very device a moment ago.
  const fresh = await users.findOne({ _id: user._id }, { projection: { devices: 1 } });
  return Boolean(fresh && knows(fresh, deviceId));
}

// What the admin sees: the names and dates, never the ids.
const deviceRows = (user) => (user.devices || []).map(({ name, firstSeen, lastSeen }) => ({ name, firstSeen, lastSeen }));

module.exports = { deviceOf, claimDevice, deviceRows, MAX_DEVICES };
