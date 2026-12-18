// Sends the verification and password-reset emails.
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

const FROM = process.env.MAIL_FROM || process.env.SMTP_USER || "תרגול קוגניטיבי <no-reply@localhost>";

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);

function layout(title, body, link, button) {
  return `<!DOCTYPE html>
<html lang="he" dir="rtl"><body style="margin:0;padding:24px;background:#f7f3ec;font-family:Arial,Helvetica,sans-serif;color:#1c1b19">
  <div style="max-width:480px;margin:0 auto;background:#ffffff;border:1.5px solid #1c1b19;border-radius:16px;padding:28px">
    <h1 style="margin:0 0 12px;font-size:22px">${title}</h1>
    <p style="margin:0 0 22px;font-size:16px;line-height:1.6">${body}</p>
    <a href="${link}" style="display:inline-block;background:#1c1b19;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:12px;font-weight:bold">${button}</a>
    <p style="margin:22px 0 0;font-size:13px;color:#7a7368;line-height:1.6">אם לא ביקשת את זה, אפשר להתעלם מהמייל.<br>הקישור: <span dir="ltr">${link}</span></p>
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
    "אימות כתובת המייל · תרגול קוגניטיבי",
    `היי ${name}, כדי להתחיל לתרגל צריך לאמת את כתובת המייל: ${link}\nהקישור בתוקף 24 שעות.`,
    layout(`היי ${escapeHtml(name)},`, "כדי להתחיל לתרגל, רק צריך לאמת את כתובת המייל. הקישור בתוקף 24 שעות.", link, "אימות המייל"),
  );
}

function sendReset(to, link) {
  return send(
    to,
    "איפוס סיסמה · תרגול קוגניטיבי",
    `לבחירת סיסמה חדשה: ${link}\nהקישור בתוקף שעה אחת.`,
    layout("איפוס סיסמה", "ביקשת לבחור סיסמה חדשה. הקישור בתוקף שעה אחת.", link, "בחירת סיסמה חדשה"),
  );
}

module.exports = { sendVerification, sendReset, mailConfigured: Boolean(transport) };
