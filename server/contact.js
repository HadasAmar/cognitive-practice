// The contact page's form: POST /api/contact { name?, email?, message, website } → { ok }.
// Works with or without an account. Each message is kept in the "messages" collection and sent to the site's mailbox.
const express = require("express");
const { allow } = require("./security");
const { sendContactNotice } = require("./mail");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_MESSAGE = 3000;
const text = (value) => (typeof value === "string" ? value.replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "").trim() : "");

function contactRouter(db) {
  const messages = db.collection("messages");
  const router = express.Router();
  router.post("/", async (req, res, next) => {
    try {
      const body = req.body || {};
      // A hidden field that people never see: only bots fill it in. Answer as if it worked.
      if (text(body.website)) return res.json({ ok: true });
      if (!allow(`contact:${req.ip}`, 5, 10 * 60 * 1000)) {
        return res.status(429).json({ error: "too_many_requests", message: "כבר נשלחו כמה פניות בזמן האחרון. אפשר לנסות שוב בעוד כמה דקות." });
      }
      const name = text(body.name).slice(0, 60);
      const email = text(body.email).toLowerCase();
      const message = text(body.message);
      if (email && (!EMAIL_RE.test(email) || email.length > 254)) {
        return res.status(400).json({ error: "invalid_email", field: "email", message: "נראה שכתובת המייל לא תקינה. שווה לבדוק שאין שגיאת הקלדה." });
      }
      if (message.length < 2) return res.status(400).json({ error: "empty", field: "message", message: "שכחת לכתוב את תוכן הפנייה. מה רצית לספר לנו?" });
      if (message.length > MAX_MESSAGE) {
        return res.status(400).json({ error: "too_long", field: "message", message: `הפנייה ארוכה מדי, אפשר עד ${MAX_MESSAGE} תווים.` });
      }
      await messages.insertOne({ name, email, message, userId: req.user?._id || null, createdAt: new Date() });
      sendContactNotice({ name, email, message }).catch((error) => console.error("contact mail failed:", error.message));
      res.json({ ok: true });
    } catch (error) {
      next(error);
    }
  });
  return router;
}

module.exports = { contactRouter };
