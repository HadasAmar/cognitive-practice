// The site's server: serves the pages and the /api for accounts and history (MongoDB).
// Start with: npm start   (reads settings from .env)
const path = require("path");
const express = require("express");
const { connect } = require("./db");
const { authRouter, loadSession, requireVerifiedUser, AuthError, GOOGLE_CLIENT_ID } = require("./auth");
const { historyRouter } = require("./history");
const { mailConfigured } = require("./mail");

const ROOT = path.join(__dirname, "..");
const PORT = Number(process.env.PORT) || 8765;
// Only these files are public. Everything else (server code, .env, node_modules) is never served.
const PUBLIC_FILES = ["index.html", "styles.css", "app.js", "store.js", "questions.js", "extra-sections.js", "auth.js"];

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

async function main() {
  const { db } = await connect();
  const app = express();
  app.disable("x-powered-by");
  // Behind a hosting proxy (Render, Railway…), so req.secure and req.ip are right.
  app.set("trust proxy", 1);

  app.use((req, res, next) => {
    res.set({
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "same-origin",
      "X-Frame-Options": "DENY",
    });
    next();
  });

  const api = express.Router();
  api.use(express.json({ limit: "100kb" }), sameOrigin, loadSession(db));
  api.get("/config", (_req, res) => res.json({ googleClientId: GOOGLE_CLIENT_ID || null }));
  api.use("/auth", authRouter(db));
  api.use("/history", requireVerifiedUser, historyRouter(db));
  api.use((_req, res) => res.status(404).json({ error: "not_found" }));
  app.use("/api", api);

  app.use("/assets", express.static(path.join(ROOT, "assets"), { dotfiles: "deny", index: false }));
  PUBLIC_FILES.forEach((file) => {
    app.get(`/${file}`, (_req, res) => res.sendFile(path.join(ROOT, file)));
  });
  app.get(["/", "/reset"], (_req, res) => res.sendFile(path.join(ROOT, "index.html")));
  app.use((_req, res) => res.status(404).send("לא נמצא"));

  // eslint-disable-next-line no-unused-vars
  app.use((error, _req, res, _next) => {
    if (error instanceof AuthError) return res.status(error.status).json({ error: error.code });
    if (error.type === "entity.parse.failed") return res.status(400).json({ error: "bad_request" });
    console.error(error);
    res.status(500).json({ error: "server" });
  });

  app.listen(PORT, () => {
    console.log(`האתר רץ: http://localhost:${PORT}`);
    if (!mailConfigured) console.log("אין הגדרות SMTP: מיילי אימות ואיפוס יודפסו כאן במקום להישלח.");
    if (!GOOGLE_CLIENT_ID) console.log("אין GOOGLE_CLIENT_ID: התחברות עם Google כבויה.");
  });
}

main().catch((error) => {
  console.error(error.message || error);
  process.exit(1);
});
