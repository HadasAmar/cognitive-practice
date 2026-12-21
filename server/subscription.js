// Subscriptions: 90 days, everything on the site, one account. There is no card payment: a signed-in user sends a
// request (POST /api/subscription/request), pays the site's owner directly, and the owner opens the subscription by
// hand in the admin area (server/admin.js). On the account: subscription { startsAt, endsAt }, subscriptionRequestedAt.
// The request itself is kept in the "messages" collection with kind: "subscription", next to the contact messages.
const express = require("express");
const { hasAccess, hasSubscription, publicUser, requireVerifiedUser, AuthError } = require("./auth");
const { allow } = require("./security");
const { sendContactNotice } = require("./mail");

const SUBSCRIPTION_DAYS = 90;
const TIME_ZONE = "Asia/Jerusalem";
const HOUR_MS = 3600 * 1000;
const PHONE_RE = /^\+?[\d\s()-]{9,20}$/;
const MAX_NOTE = 1000;
// Who hears about a new request, and who gets a copy.
const NOTICE_TO = "amtamar747@gmail.com";
const NOTICE_CC = "star02262@gmail.com";

const dayInIsrael = (date) => new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(date);
const text = (value) => (typeof value === "string" ? value.replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "").trim() : "");

// The end of the 90th day in Israel (summer or winter time). A subscription that still runs is extended from its own end.
function nextEnd(user, now = new Date()) {
  const from = hasSubscription(user) ? user.subscription.endsAt.getTime() - 12 * HOUR_MS : now.getTime();
  const day = dayInIsrael(new Date(from + SUBSCRIPTION_DAYS * 24 * HOUR_MS));
  const ends = ["+02:00", "+03:00"].map((offset) => new Date(`${day}T23:59:59${offset}`));
  return ends.find((end) => dayInIsrael(end) === day);
}

function subscriptionRouter(db) {
  const router = express.Router();
  const users = db.collection("users");
  const messages = db.collection("messages");

  router.post("/request", requireVerifiedUser, async (req, res) => {
    const { user } = req;
    if (hasAccess(user)) throw new AuthError("already_subscribed", 409);
    const phone = text(req.body?.phone);
    const note = text(req.body?.note).slice(0, MAX_NOTE);
    if (phone && !PHONE_RE.test(phone)) throw new AuthError("invalid_phone");
    if (!allow(`subscription:${user._id}`, 5, 60 * 60 * 1000)) throw new AuthError("too_many_requests", 429);

    const now = new Date();
    // One open request for each account: sending again updates it, and an empty field keeps what was already there.
    await messages.updateOne(
      { userId: user._id, kind: "subscription", handled: { $ne: true } },
      { $set: { name: user.name, email: user.email, ...(phone ? { phone } : {}), ...(note ? { message: note } : {}), createdAt: now } },
      { upsert: true },
    );
    await users.updateOne({ _id: user._id }, { $set: { subscriptionRequestedAt: now } });
    sendContactNotice({
      title: "בקשת מנוי חדשה",
      name: user.name,
      email: user.email,
      phone,
      message: note || "(בלי הודעה)",
      to: NOTICE_TO,
      cc: NOTICE_CC,
    })
      .catch((error) => console.error("subscription mail failed:", error.message));
    res.json({ user: publicUser({ ...user, subscriptionRequestedAt: now }) });
  });

  return router;
}

module.exports = { subscriptionRouter, nextEnd, SUBSCRIPTION_DAYS };
