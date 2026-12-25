// Sends the verification, password-reset and subscription emails.
// Without SMTP settings in .env, the email is printed to the server log instead, for local testing.
const nodemailer = require("nodemailer");

const port = Number(process.env.SMTP_PORT) || 587;
const transport = process.env.SMTP_HOST
  ? nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  })
  : null;

const FROM = process.env.MAIL_FROM || process.env.SMTP_USER || "TestTay <no-reply@localhost>";

// The site's address in every email.
const SITE_URL = "https://testay.onrender.com";

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);

// Gmail drops dir from <html> and <body>, so the direction is set on every block as well.
const RTL = "direction:rtl;text-align:right;unicode-bidi:embed";

// `note`: the small print under the button, with the link written out. Off for an email nobody asked for.
function layout(title, body, link, button, note = true) {
  return `<!DOCTYPE html>
<html lang="he" dir="rtl"><body dir="rtl" style="margin:0;padding:24px;background:#f7f3ec;font-family:Arial,Helvetica,sans-serif;color:#1c1b19;${RTL}">
  <div dir="rtl" style="max-width:480px;margin:0 auto;background:#ffffff;border:1.5px solid #1c1b19;border-radius:16px;padding:28px;${RTL}">
    <h1 dir="rtl" style="margin:0 0 12px;font-size:22px;${RTL}">${title}</h1>
    <p dir="rtl" style="margin:0 0 22px;font-size:16px;line-height:1.6;${RTL}">${body}</p>
    <div dir="rtl" style="${RTL}"><a href="${link}" style="display:inline-block;background:#1c1b19;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:12px;font-weight:bold">${button}</a></div>
    ${note ? `<p dir="rtl" style="margin:22px 0 0;font-size:13px;color:#7a7368;line-height:1.6;${RTL}">לא ביקשת את זה? אפשר פשוט להתעלם מהמייל.<br>הקישור: <span dir="ltr" style="direction:ltr;unicode-bidi:embed;word-break:break-all">${link}</span></p>` : ""}
  </div>
</body></html>`;
}

async function send(to, subject, text, html) {
  if (!transport) {
    console.log(`\n[מייל לא נשלח, אין הגדרות SMTP]\nאל: ${to}\nנושא: ${subject}\n${text}\n`);
    return;
  }
  await transport.sendMail({ from: FROM, to, subject, text, html });
}

function sendVerification(to, name, link) {
  return send(
    to,
    "אימות כתובת המייל · TestTay",
    `היי ${name}, נשאר רק ללחוץ ולאמת את המייל: ${link}\nהקישור בתוקף ל־24 שעות.`,
    layout(`היי ${escapeHtml(name)},`, "לחצי על הכפתור כדי לאמת את המייל, ואפשר להמשיך באתר. הקישור בתוקף ל־24 שעות.", link, "אימות המייל"),
  );
}

function sendReset(to, link) {
  return send(
    to,
    "איפוס סיסמה · TestTay",
    `הקישור לבחירת סיסמה חדשה מחכה לך כאן: ${link}\nהוא בתוקף לשעה אחת.`,
    layout("איפוס סיסמה", "ביקשת להחליף סיסמה? לחצי על הכפתור ובחרי חדשה. הקישור בתוקף לשעה אחת.", link, "לבחירת סיסמה חדשה"),
  );
}

// Sent when the subscription is opened (or extended) in the admin area. `until` is a date in words.
function sendSubscriptionOpened(to, name, until) {
  return send(
    to,
    "המנוי שלך פעיל · TestTay",
    `היי ${name}, המנוי שלך פעיל עד ${until}, וכל האתר פתוח בפנייך. יאללה, מתחילות: ${SITE_URL}/`,
    layout(`היי ${escapeHtml(name)},`, `המנוי שלך פעיל עד ${until}, וכל האתר פתוח בפנייך: כל הנושאים, המבחן המלא והגרפים.`, `${SITE_URL}/`, "יאללה לתרגל", false),
  );
}

// A message from the contact page or a subscription request, sent to the site's own mailbox (CONTACT_TO, or the SMTP account).
// Subscription requests go to their own addresses (NOTICE_TO and NOTICE_CC in subscription.js).
// "Reply" in the mailbox answers the sender, when she left an email.
async function sendContactNotice({ title = "פנייה חדשה מהאתר", name, email, phone, message, to: address, cc }) {
  const to = address || process.env.CONTACT_TO || process.env.SMTP_USER;
  const subject = `${title}${name ? ` · ${name}` : ""}`;
  const text = `שם: ${name || "-"}\nמייל: ${email || "-"}${phone ? `\nטלפון: ${phone}` : ""}\n\n${message}`;
  if (!transport || !to) {
    console.log(`\n[${title}]\n${text}\n`);
    return;
  }
  const html = `<!DOCTYPE html><html lang="he" dir="rtl"><body dir="rtl" style="font-family:Arial,Helvetica,sans-serif;color:#1c1b19;${RTL}">
  <p dir="rtl" style="${RTL}"><b>שם:</b> ${escapeHtml(name || "-")}<br><b>מייל:</b> <span dir="ltr">${escapeHtml(email || "-")}</span>${phone ? `<br><b>טלפון:</b> <span dir="ltr">${escapeHtml(phone)}</span>` : ""}</p>
  <p dir="rtl" style="white-space:pre-wrap;line-height:1.6;${RTL}">${escapeHtml(message)}</p></body></html>`;
  await transport.sendMail({ from: FROM, to, ...(cc ? { cc } : {}), subject: subject.replace(/[\r\n]+/g, " "), text, html, ...(email ? { replyTo: email } : {}) });
}

// Who hears about requests from the site (a subscription, a devices reset), and who gets a copy.
const OWNER_NOTICE = { to: "amtamar747@gmail.com", cc: "star02262@gmail.com" };

module.exports = { OWNER_NOTICE, sendVerification, sendReset, sendSubscriptionOpened, sendContactNotice, SITE_URL, mailConfigured: Boolean(transport) };
