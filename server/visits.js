// Visits to the site, where they come from and on which device. Anonymous counters, one document for each day in Israel:
//   { day: "2026-12-22", visits, people, sources: { google: 3, … }, devices: { mobile: 4, … } }
// A visit is one browser session (the page sends it once per tab, see app.js). people: browsers that came for the
// first time. Nothing about the visitor is kept.
const express = require("express");
const { allow } = require("./security");

const TIME_ZONE = "Asia/Jerusalem";
const HOUR_MS = 60 * 60 * 1000;
const PER_HOUR = 60;
const BOTS = /bot|crawl|spider|slurp|preview|headless|lighthouse|monitor/i;

// Referring sites that matter, by host. Anything else is kept by its own host name.
const KNOWN_HOSTS = [
  [/(^|\.)google\.[a-z.]+$/, "google"],
  [/(^|\.)bing\.com$/, "bing"],
  [/(^|\.)instagram\.com$/, "instagram"],
  [/(^|\.)(facebook\.com|fb\.com|fb\.me)$/, "facebook"],
  [/(^|\.)(whatsapp\.com|whatsapp\.net|wa\.me)$/, "whatsapp"],
  [/(^|\.)tiktok\.com$/, "tiktok"],
  [/(^|\.)(linkedin\.com|lnkd\.in)$/, "linkedin"],
  [/(^|\.)(youtube\.com|youtu\.be)$/, "youtube"],
  [/(^|\.)(t\.me|telegram\.org)$/, "telegram"],
  [/(^|\.)(t\.co|x\.com|twitter\.com)$/, "x"],
  [/(^|\.)(chatgpt\.com|openai\.com)$/, "chatgpt"],
];
// Short names people put in ?utm_source=…
const UTM_ALIASES = { ig: "instagram", fb: "facebook", wa: "whatsapp", tg: "telegram", tt: "tiktok", twitter: "x" };

const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(new Date());

// A database field name: lower-case letters, digits and dashes, with "_" for dots. Never empty, never "$…".
function fieldName(text, max = 40) {
  const clean = String(text || "").toLowerCase().replace(/^www\./, "").replace(/[^a-z0-9.-]/g, "").slice(0, max);
  return clean.replace(/\./g, "_");
}

// ?utm_source=… wins, then the site the visitor came from, else a direct visit.
function sourceOf({ utm, from }, ownHost) {
  const tag = fieldName(utm, 30);
  if (tag) return UTM_ALIASES[tag] || tag;
  const host = String(from || "").toLowerCase().replace(/^www\./, "");
  if (!host || host === String(ownHost || "").toLowerCase().replace(/^www\./, "").split(":")[0]) return "direct";
  const known = KNOWN_HOSTS.find(([pattern]) => pattern.test(host));
  return known ? known[1] : fieldName(host) || "direct";
}

function deviceOf(agent) {
  if (/iPad|Tablet|Android(?!.*Mobile)/i.test(agent)) return "tablet";
  if (/Mobi|iPhone|Android/i.test(agent)) return "mobile";
  return "desktop";
}

function visitsRouter(db) {
  const stats = db.collection("visit_stats");
  const router = express.Router();

  router.post("/", async (req, res) => {
    const agent = String(req.get("user-agent") || "");
    if (!BOTS.test(agent) && allow(`visit:${req.ip}`, PER_HOUR, HOUR_MS)) {
      const { utm, from, first } = req.body || {};
      const inc = {
        visits: 1,
        [`sources.${sourceOf({ utm, from }, req.get("host"))}`]: 1,
        [`devices.${deviceOf(agent)}`]: 1,
      };
      if (first === true) inc.people = 1;
      await stats.updateOne({ day: today() }, { $inc: inc }, { upsert: true });
    }
    res.json({ ok: true });
  });

  return router;
}

// For the admin: each day since fromDay (oldest first), and the totals of the same days.
async function visitReport(db, fromDay) {
  const rows = await db.collection("visit_stats").find({ day: { $gte: fromDay } }, { projection: { _id: 0 } }).sort({ day: 1 }).toArray();
  const add = (into, counts) => Object.entries(counts || {}).forEach(([key, value]) => { into[key] = (into[key] || 0) + value; });
  const sum = { visits: 0, people: 0, sources: {}, devices: {} };
  rows.forEach((row) => {
    sum.visits += row.visits || 0;
    sum.people += row.people || 0;
    add(sum.sources, row.sources);
    add(sum.devices, row.devices);
  });
  const ranked = (counts) => Object.entries(counts).map(([key, visits]) => ({ key, visits })).sort((a, b) => b.visits - a.visits);
  return {
    byDay: new Map(rows.map((row) => [row.day, { visits: row.visits || 0, people: row.people || 0 }])),
    visits: sum.visits,
    people: sum.people,
    sources: ranked(sum.sources),
    devices: ranked(sum.devices),
  };
}

module.exports = { visitsRouter, visitReport, sourceOf, deviceOf };
