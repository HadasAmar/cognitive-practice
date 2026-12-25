// Accounts: email + password (verified address) or Google, kept in MongoDB.
// Sessions live in an httpOnly cookie that holds a random token; MongoDB keeps only its hash.
const express = require("express");
const { ObjectId } = require("mongodb");
const { OAuth2Client } = require("google-auth-library");
const { hashPassword, verifyPassword, newToken, hashToken, allow } = require("./security");
const { sendVerification, sendReset, sendContactNotice, OWNER_NOTICE, SITE_URL } = require("./mail");
const { deviceOf, claimDevice, MAX_DEVICES } = require("./devices");

const COOKIE = "cp_session";
const SESSION_DAYS = 30;
const VERIFY_HOURS = 24;
const RESET_HOURS = 1;
const DEVICE_REQUEST_HOURS = 24;
const MAX_NOTE = 1000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || "";
const googleClient = GOOGLE_CLIENT_ID ? new OAuth2Client(GOOGLE_CLIENT_ID) : null;

class AuthError extends Error {
  constructor(code, status = 400, extra = undefined) {
    super(code);
    this.code = code;
    this.status = status;
    this.extra = extra; // more fields for the JSON answer
  }
}

const hours = (n) => new Date(Date.now() + n * 3600 * 1000);
// Links in emails always lead to the site's one address, whichever address she came from. Only a local run links to itself.
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1"]);
const appUrl = (req) => (LOCAL_HOSTS.has(req.hostname) ? `${req.protocol}://${req.get("host")}` : SITE_URL);
const cleanEmail = (value) => String(value || "").trim().toLowerCase();
const cleanName = (value) => String(value || "").trim().replace(/\s+/g, " ");
const cleanText = (value) => (typeof value === "string" ? value.replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "").trim() : "");

// "How old are you?" is asked once. The answer is kept with its date, so the age moves on by itself.
const MIN_AGE = 10;
const MAX_AGE = 120;
const AGE_LATER_DAYS = 7;

function readAge(value) {
  const text = String(value ?? "").trim();
  const age = /^\d{1,3}$/.test(text) ? Number(text) : 0;
  if (age < MIN_AGE || age > MAX_AGE) throw new AuthError("age_required");
  return { age, ageAt: new Date() };
}

function currentAge(user) {
  if (!user?.age) return null;
  const then = new Date(user.ageAt || Date.now());
  const now = new Date();
  let years = now.getFullYear() - then.getFullYear();
  if (now.getMonth() < then.getMonth() || (now.getMonth() === then.getMonth() && now.getDate() < then.getDate())) years -= 1;
  return user.age + Math.max(0, years);
}

const isAdmin = (user) => Boolean(user && user.role === "admin" && user.emailVerified && !user.blocked);

// A subscription is opened by hand in the admin area (server/subscription.js). An admin needs one too:
// the role opens only the admin area.
const hasSubscription = (user) => user?.subscription?.endsAt > new Date();
const hasAccess = (user) => Boolean(user?.emailVerified && hasSubscription(user));

function publicUser(user) {
  if (!user) return null;
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    age: currentAge(user),
    askAge: !user.age && !(user.ageLaterAt > hours(-AGE_LATER_DAYS * 24)),
    verified: Boolean(user.emailVerified),
    provider: user.googleSub && !user.passwordHash ? "google" : "password",
    access: hasAccess(user),
    subscriptionEndsAt: user.subscription?.endsAt || null,
    subscriptionRequestedAt: user.subscriptionRequestedAt || null,
    ...(user.role === "admin" ? { admin: true } : {}),
  };
}

function readCookie(req, name) {
  const header = req.headers.cookie || "";
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return null;
}

function cookieOptions(req) {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: req.secure,
    path: "/",
  };
}

// One person at a time: users.sessionId names the only session that works. The latest sign-in takes over,
// and the older session stays in the collection only so its page can say why it was signed out.
// deviceId: from admitDevice. The session stays tied to that device (see loadSession).
async function startSession(db, req, res, userId, deviceId) {
  const token = newToken();
  const sessionId = hashToken(token);
  await db.collection("sessions").insertOne({
    _id: sessionId,
    userId,
    ...(deviceId ? { deviceId } : {}),
    createdAt: new Date(),
    expiresAt: hours(SESSION_DAYS * 24),
  });
  await db.collection("users").updateOne({ _id: userId }, { $set: { sessionId } });
  res.cookie(COOKIE, token, { ...cookieOptions(req), maxAge: SESSION_DAYS * 24 * 3600 * 1000 });
}

// Every sign-in passes here first: a fourth device is refused (server/devices.js). The refusal carries a short-lived
// token, so she can ask for a reset from this device without being signed in.
async function admitDevice(db, req, res, user) {
  const deviceId = deviceOf(req, res);
  if (await claimDevice(db, req, user, deviceId)) return deviceId;
  const deviceToken = await issueToken(db, user._id, "devices", DEVICE_REQUEST_HOURS);
  throw new AuthError("too_many_devices", 403, { deviceToken, maxDevices: MAX_DEVICES });
}

// Is this the account's one working session? An account that signed in before this rule has none yet:
// the first of its sessions to come back becomes the one.
async function isCurrentSession(db, user, session) {
  if (user.sessionId) return user.sessionId === session._id;
  const users = db.collection("users");
  const claimed = await users.updateOne({ _id: user._id, sessionId: null }, { $set: { sessionId: session._id } });
  if (claimed.matchedCount) return true;
  return (await users.findOne({ _id: user._id }))?.sessionId === session._id;
}

// Puts req.user (or null) on every API request. req.replaced: signed out because the account was opened elsewhere.
// req.deviceBlocked: this session's device is no longer one of the account's three (the list was reset and others
// took the places). Sessions from before the device rule have no deviceId and run until they end.
function loadSession(db) {
  return async (req, _res, next) => {
    req.user = null;
    req.replaced = false;
    req.deviceBlocked = null;
    const token = readCookie(req, COOKIE);
    if (token) {
      const session = await db.collection("sessions").findOne({ _id: hashToken(token), expiresAt: { $gt: new Date() } });
      if (session) {
        req.sessionId = session._id;
        // A blocked account is signed out everywhere.
        const user = await db.collection("users").findOne({ _id: session.userId, blocked: { $ne: true } });
        if (user && await isCurrentSession(db, user, session)) {
          if (!session.deviceId || await claimDevice(db, req, user, session.deviceId)) req.user = user;
          else req.deviceBlocked = user;
        } else req.replaced = Boolean(user);
      }
    }
    next();
  };
}

function requireVerifiedUser(req, res, next) {
  if (!req.user) {
    const error = req.deviceBlocked ? "too_many_devices" : req.replaced ? "session_replaced" : "not_signed_in";
    return res.status(401).json({ error });
  }
  if (!req.user.emailVerified) return res.status(403).json({ error: "not_verified" });
  next();
}

function requireAccess(req, res, next) {
  requireVerifiedUser(req, res, () => {
    if (!hasAccess(req.user)) return res.status(403).json({ error: "no_subscription" });
    next();
  });
}

function limit(key, max, minutes) {
  if (!allow(key, max, minutes * 60 * 1000)) throw new AuthError("too_many_requests", 429);
}

function rejectBlocked(user) {
  if (user?.blocked) throw new AuthError("blocked", 403);
}

async function issueToken(db, userId, type, ttlHours) {
  const token = newToken();
  await db.collection("tokens").deleteMany({ userId, type });
  await db.collection("tokens").insertOne({ _id: hashToken(token), userId, type, expiresAt: hours(ttlHours) });
  return token;
}

async function takeToken(db, token, type) {
  if (!token) return null;
  return db.collection("tokens").findOneAndDelete({ _id: hashToken(token), type, expiresAt: { $gt: new Date() } });
}

async function sendVerifyEmail(db, req, user) {
  const token = await issueToken(db, user._id, "verify", VERIFY_HOURS);
  await sendVerification(user.email, user.name, `${appUrl(req)}/api/auth/verify?token=${token}`);
}

function authRouter(db) {
  const router = express.Router();
  const users = db.collection("users");

  router.get("/me", async (req, res) => {
    if (req.deviceBlocked) {
      const deviceToken = await issueToken(db, req.deviceBlocked._id, "devices", DEVICE_REQUEST_HOURS);
      return res.json({ user: null, devices: { deviceToken, maxDevices: MAX_DEVICES } });
    }
    res.json({ user: publicUser(req.user), replaced: req.replaced });
  });

  // From the device that was refused: asks the site's owner to reset the account's devices. She does it in the admin area.
  router.post("/devices-request", async (req, res) => {
    limit(`devices-request:${req.ip}`, 10, 60);
    const token = await db.collection("tokens").findOne({
      _id: hashToken(String(req.body.token || "")), type: "devices", expiresAt: { $gt: new Date() },
    });
    if (!token) throw new AuthError("invalid_token");
    const user = await users.findOne({ _id: token.userId });
    if (!user) throw new AuthError("invalid_token");
    rejectBlocked(user);
    limit(`devices-request:${user._id}`, 3, 60);
    const note = cleanText(req.body.note).slice(0, MAX_NOTE);
    const now = new Date();
    // One open request for each account: sending again updates it.
    await db.collection("messages").updateOne(
      { userId: user._id, kind: "devices", handled: { $ne: true } },
      { $set: { name: user.name, email: user.email, ...(note ? { message: note } : {}), createdAt: now } },
      { upsert: true },
    );
    await users.updateOne({ _id: user._id }, { $set: { devicesRequestedAt: now } });
    sendContactNotice({
      title: "בקשה לאיפוס מכשירים",
      name: user.name,
      email: user.email,
      message: note || "(בלי הודעה)",
      ...OWNER_NOTICE,
    }).catch((error) => console.error("devices mail failed:", error.message));
    res.json({ ok: true });
  });

  router.post("/signup", async (req, res) => {
    limit(`signup:${req.ip}`, 10, 60);
    const name = cleanName(req.body.name);
    const email = cleanEmail(req.body.email);
    const password = String(req.body.password || "");
    if (name.split(" ").length < 2 || name.length < 4 || name.length > 60) throw new AuthError("name_required");
    const age = readAge(req.body.age);
    if (!EMAIL_RE.test(email) || email.length > 200) throw new AuthError("invalid_email");
    if (password.length < 8 || password.length > 200) throw new AuthError("weak_password");

    const existing = await users.findOne({ email });
    if (existing) throw new AuthError("email_taken", 409);

    const user = {
      _id: new ObjectId(),
      email,
      name,
      ...age,
      passwordHash: await hashPassword(password),
      emailVerified: false,
      createdAt: new Date(),
    };
    try {
      await users.insertOne(user);
    } catch (error) {
      if (error.code === 11000) throw new AuthError("email_taken", 409);
      throw error;
    }
    await sendVerifyEmail(db, req, user);
    await startSession(db, req, res, user._id, await admitDevice(db, req, res, user));
    res.status(201).json({ user: publicUser(user) });
  });

  router.post("/login", async (req, res) => {
    const email = cleanEmail(req.body.email);
    limit(`login-ip:${req.ip}`, 30, 15);
    limit(`login-email:${email}`, 8, 15);
    const user = await users.findOne({ email });
    const ok = await verifyPassword(String(req.body.password || ""), user?.passwordHash);
    if (!user || !ok) throw new AuthError("bad_credentials", 401);
    rejectBlocked(user);
    await startSession(db, req, res, user._id, await admitDevice(db, req, res, user));
    res.json({ user: publicUser(user) });
  });

  router.post("/logout", async (req, res) => {
    // Signing out of the working session also removes the replaced ones, so none of them comes back to life.
    if (req.user) {
      await db.collection("sessions").deleteMany({ userId: req.user._id });
      await users.updateOne({ _id: req.user._id, sessionId: req.sessionId }, { $unset: { sessionId: "" } });
    } else if (req.sessionId) {
      await db.collection("sessions").deleteOne({ _id: req.sessionId });
    }
    res.clearCookie(COOKIE, cookieOptions(req));
    res.json({ ok: true });
  });

  // For accounts that never met the question in the sign-up form (Google, older accounts), and for changes.
  router.post("/age", async (req, res) => {
    if (!req.user) throw new AuthError("not_signed_in", 401);
    limit(`age:${req.user._id}`, 20, 60);
    // "Maybe later": asked again in a week.
    const age = req.body.later === true ? { ageLaterAt: new Date() } : readAge(req.body.age);
    await users.updateOne({ _id: req.user._id }, { $set: age });
    res.json({ user: publicUser({ ...req.user, ...age }) });
  });

  router.post("/resend", async (req, res) => {
    if (!req.user) throw new AuthError("not_signed_in", 401);
    if (req.user.emailVerified) return res.json({ ok: true });
    limit(`resend:${req.user._id}`, 3, 15);
    await sendVerifyEmail(db, req, req.user);
    res.json({ ok: true });
  });

  // The link in the verification email. Signs the user in, unless she is already signed in where she signed up:
  // opening the link on the phone should not sign her out of the computer.
  router.get("/verify", async (req, res) => {
    const token = await takeToken(db, req.query.token, "verify");
    if (!token) return res.redirect("/?verify=invalid");
    await users.updateOne({ _id: token.userId }, { $set: { emailVerified: true } });
    if (req.user?._id.equals(token.userId)) return res.redirect("/?verify=ok");
    const user = await users.findOne({ _id: token.userId });
    const elsewhere = user?.sessionId
      && await db.collection("sessions").findOne({ _id: user.sessionId, expiresAt: { $gt: new Date() } });
    if (elsewhere) return res.redirect("/?verify=done");
    const deviceId = deviceOf(req, res);
    if (!user || !await claimDevice(db, req, user, deviceId)) return res.redirect("/?verify=done");
    await startSession(db, req, res, token.userId, deviceId);
    res.redirect("/?verify=ok");
  });

  // Same answer whether or not the address has an account.
  router.post("/forgot", async (req, res) => {
    const email = cleanEmail(req.body.email);
    limit(`forgot-ip:${req.ip}`, 10, 60);
    if (EMAIL_RE.test(email) && allow(`forgot-email:${email}`, 3, 60 * 60 * 1000)) {
      const user = await users.findOne({ email });
      if (user && !user.blocked) {
        const token = await issueToken(db, user._id, "reset", RESET_HOURS);
        await sendReset(user.email, `${appUrl(req)}/reset?token=${token}`);
      }
    }
    res.json({ ok: true });
  });

  router.post("/reset", async (req, res) => {
    limit(`reset:${req.ip}`, 10, 15);
    const password = String(req.body.password || "");
    if (password.length < 8 || password.length > 200) throw new AuthError("weak_password");
    // Looked at first and used only after the device check, so a refused device leaves the link working.
    const link = req.body.token
      && await db.collection("tokens").findOne({ _id: hashToken(String(req.body.token)), type: "reset", expiresAt: { $gt: new Date() } });
    const owner = link && await users.findOne({ _id: link.userId });
    if (!owner) throw new AuthError("invalid_token");
    rejectBlocked(owner);
    const deviceId = await admitDevice(db, req, res, owner);
    const token = await takeToken(db, req.body.token, "reset");
    if (!token) throw new AuthError("invalid_token");
    // Opening the link proves the address, so it also counts as verified.
    await users.updateOne(
      { _id: token.userId },
      { $set: { passwordHash: await hashPassword(password), emailVerified: true } },
    );
    await db.collection("sessions").deleteMany({ userId: token.userId });
    await startSession(db, req, res, token.userId, deviceId);
    res.json({ user: publicUser(await users.findOne({ _id: token.userId })) });
  });

  router.post("/google", async (req, res) => {
    if (!googleClient) throw new AuthError("google_not_configured", 503);
    limit(`google:${req.ip}`, 20, 15);
    let payload;
    try {
      const ticket = await googleClient.verifyIdToken({ idToken: String(req.body.credential || ""), audience: GOOGLE_CLIENT_ID });
      payload = ticket.getPayload();
    } catch {
      throw new AuthError("google_failed", 401);
    }
    if (!payload?.email || !payload.email_verified) throw new AuthError("google_failed", 401);

    const email = cleanEmail(payload.email);
    let user = await users.findOne({ $or: [{ googleSub: payload.sub }, { email }] });
    rejectBlocked(user);
    if (user) {
      // Google vouches for this address, so an existing email account is linked to it.
      // An address that was never verified may have been registered by someone else: her password, sessions,
      // links and devices go, so only the owner of the address gets in.
      if (!user.emailVerified) {
        await users.updateOne({ _id: user._id }, { $unset: { passwordHash: "", sessionId: "", devices: "" } });
        await db.collection("sessions").deleteMany({ userId: user._id });
        await db.collection("tokens").deleteMany({ userId: user._id });
      }
      await users.updateOne({ _id: user._id }, { $set: { googleSub: payload.sub, emailVerified: true } });
      user = await users.findOne({ _id: user._id });
    } else {
      user = {
        _id: new ObjectId(),
        email,
        name: cleanName(payload.name) || email.split("@")[0],
        googleSub: payload.sub,
        emailVerified: true,
        createdAt: new Date(),
      };
      await users.insertOne(user);
    }
    await startSession(db, req, res, user._id, await admitDevice(db, req, res, user));
    res.json({ user: publicUser(user) });
  });

  return router;
}

module.exports = {
  authRouter,
  loadSession,
  requireVerifiedUser,
  requireAccess,
  isAdmin,
  hasAccess,
  hasSubscription,
  publicUser,
  currentAge,
  issueToken,
  sendVerifyEmail,
  appUrl,
  AuthError,
  GOOGLE_CLIENT_ID,
  RESET_HOURS,
};
