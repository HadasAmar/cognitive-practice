// The site's server: serves the pages and the /api for accounts, subscriptions, history and the contact form (MongoDB).
//   npm start     → builds the public site (tools/build.js → dist/: one minified, obfuscated script) and serves it
//   npm run dev   → DEV=1: serves the source files as they are, for development and tests
// Settings come from .env. Never served: .env, server/, tools/, node_modules/ (and admin/ only to an admin), and, outside DEV, the source scripts.
// The practice code (questions and generators) goes only to a running subscription: GET /api/practice.js (tools/practice.js).
const fs = require("fs");
const path = require("path");
const express = require("express");
const { connect } = require("./db");
const { authRouter, loadSession, requireAccess, AuthError, GOOGLE_CLIENT_ID } = require("./auth");
const { historyRouter } = require("./history");
const { seenRouter } = require("./seen");
const { demoRouter } = require("./demo");
const { visitsRouter } = require("./visits");
const { contactRouter } = require("./contact");
const { subscriptionRouter } = require("./subscription");
const { payments, checkoutRouter, ipnRouter } = require("./payments");
const { adminRouter, adminPages } = require("./admin");
const { mailConfigured } = require("./mail");
const { PAGES, renderPage, footerHtml } = require("./pages");
const { practiceSource, demoBankSource } = require("../tools/practice");

const ROOT = path.join(__dirname, "..");
const DIST = path.join(ROOT, "dist");
const PRACTICE_BUILD = path.join(ROOT, "dist-practice", "practice.js"); // outside dist/, which is public
const PORT = Number(process.env.PORT) || 8765;
const DEV = process.env.DEV === "1";
// In DEV only these source files are public; otherwise only the build in dist/ is.
// The practice files are not among them: in DEV too they come only through /api/practice.js.
const DEV_FILES = ["styles.css", "footer.css", "pages.css", "share.css", "contact.js", "share.js", "app.js", "store.js", "catalog.js", "views.js", "practice-loader.js", "auth.js"];

// What the browser may load, and from where. Google is here for the sign-in button and the fonts.
const CSP = [
  "default-src 'self'",
  "script-src 'self' https://accounts.google.com/gsi/client",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://accounts.google.com/gsi/style",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: https://*.googleusercontent.com",
  "connect-src 'self' https://accounts.google.com/gsi/",
  "frame-src https://accounts.google.com/gsi/",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

// The site's page, with the footer strip in place of its marker.
function siteHtml() {
  const file = DEV ? path.join(ROOT, "index.html") : path.join(DIST, "index.html");
  return fs.readFileSync(file, "utf8").replace("<!--site-footer-->", footerHtml(null, true));
}

// Rejects API writes sent from other sites.
function sameOrigin(req, res, next) {
  if (req.method === "GET" || req.method === "HEAD") return next();
  const origin = req.get("origin");
  if (origin) {
    let host = null;
    try {
      host = new URL(origin).host;
    } catch {
      /* ignore */
    }
    if (host !== req.get("host")) return res.status(403).json({ error: "bad_origin" });
  }
  next();
}

// The whole site on one database. Used by main() below, and by the tests.
function createApp(db, service = payments(db)) {
  const app = express();
  app.disable("x-powered-by");
  // Behind a hosting proxy (Render, Railway…), so req.secure and req.ip are right.
  app.set("trust proxy", 1);

  if (!DEV && (!fs.existsSync(path.join(DIST, "index.html")) || !fs.existsSync(PRACTICE_BUILD))) {
    throw new Error("אין גרסה בנויה בתיקיות dist/ ו־dist-practice/. מריצים npm run build (או npm run dev לקבצי המקור).");
  }
  const cachedHtml = DEV ? null : siteHtml();
  const cachedPractice = DEV ? null : fs.readFileSync(PRACTICE_BUILD, "utf8");

  app.use((req, res, next) => {
    res.set({
      "Content-Security-Policy": CSP,
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "same-origin",
      "X-Frame-Options": "DENY",
      "Cross-Origin-Opener-Policy": "same-origin-allow-popups",
      "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
    });
    if (req.secure) res.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
    next();
  });

  // SUMIT's payment notices come from SUMIT's servers, so they skip the same-origin check (server/payments.js).
  app.use("/api/payments/sumit", ipnRouter(service));

  const api = express.Router();
  api.use(express.json({ limit: "100kb" }), sameOrigin, loadSession(db));
  api.get("/config", (_req, res) => res.json({ googleClientId: GOOGLE_CLIENT_ID || null }));
  api.use("/auth", authRouter(db));
  // The questions themselves: only to a running subscription. Never cached by anything shared.
  api.get("/practice.js", requireAccess, (_req, res) => {
    res.type("text/javascript").set({ "Cache-Control": "private, no-cache", Vary: "Cookie" });
    res.send(cachedPractice || practiceSource(ROOT));
  });
  api.use("/history", requireAccess, historyRouter(db));
  api.use("/seen", requireAccess, seenRouter(db));
  api.use("/subscription/checkout", checkoutRouter(db, service));
  api.use("/subscription", subscriptionRouter(db));
  api.use("/contact", contactRouter(db));
  // Anonymous counts of the sample exam, open to visitors without an account (server/demo.js).
  api.use("/demo", demoRouter(db));
  api.use("/visit", visitsRouter(db));
  api.use("/admin", adminRouter(db));
  api.use((_req, res) => res.status(404).json({ error: "not_found" }));
  app.use("/api", api);

  // The admin area: the page is sent only to a signed-in admin (server/admin.js).
  app.use("/admin", loadSession(db), adminPages());

  app.use("/assets", express.static(path.join(ROOT, "assets"), { dotfiles: "deny", index: false }));
  app.get("/index.html", (_req, res) => res.redirect(301, "/"));
  app.get(["/", "/reset"], (_req, res) => res.type("html").set("Cache-Control", "no-cache").send(cachedHtml || siteHtml()));
  // privacy, terms, accessibility, contact (server/pages.js)
  PAGES.forEach((page) => {
    app.get(`/${page}`, (_req, res) => res.type("html").set("Cache-Control", "no-cache").send(renderPage(page)));
  });
  if (DEV) {
    app.get("/demo-bank.js", (_req, res) => {
      const sources = ["catalog.js", "views.js"].map((file) => fs.readFileSync(path.join(ROOT, file), "utf8"));
      res.type("text/javascript").send(demoBankSource(ROOT, sources));
    });
    DEV_FILES.forEach((file) => {
      app.get(`/${file}`, (_req, res) => res.sendFile(path.join(ROOT, file)));
    });
  } else {
    app.use(express.static(DIST, { dotfiles: "deny", index: false }));
  }
  app.use((_req, res) => res.status(404).send("לא נמצא"));

  // eslint-disable-next-line no-unused-vars
  app.use((error, _req, res, _next) => {
    if (error instanceof AuthError) return res.status(error.status).json({ ...error.extra, error: error.code });
    if (error.type === "entity.parse.failed") return res.status(400).json({ error: "bad_request" });
    console.error(error);
    res.status(500).json({ error: "server" });
  });

  return app;
}

async function main() {
  const { db } = await connect();
  const service = payments(db);
  const app = createApp(db, service);
  service.startScheduler();

  app.listen(PORT, (error) => {
    if (error) {
      console.error(error.code === "EADDRINUSE" ? `הפורט ${PORT} תפוס: האתר כבר רץ בחלון אחר.` : error.message);
      process.exit(1);
    }
    console.log(`האתר רץ: http://localhost:${PORT}${DEV ? "  (קבצי המקור, למפתחים)" : ""}`);
    if (!mailConfigured) console.log("אין הגדרות SMTP: מיילי אימות ואיפוס יודפסו כאן במקום להישלח.");
    if (!GOOGLE_CLIENT_ID) console.log("אין GOOGLE_CLIENT_ID: התחברות עם Google כבויה.");
  });
}

if (require.main === module) {
  main().catch((error) => {
    console.error(error.message || error);
    process.exit(1);
  });
}

module.exports = { createApp };
