// The practice topics (id and title), read from the site's own catalog.js, so the admin area and the history always
// use the same names as the site. The file runs in an empty sandbox; only plain text comes back.
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.join(__dirname, "..");
let topics = null;

function listTopics() {
  if (topics) return topics;
  try {
    const source = fs.readFileSync(path.join(ROOT, "catalog.js"), "utf8");
    const json = vm.runInNewContext(
      `${source}\n;JSON.stringify(SECTIONS.map(({ id, title }) => ({ id, title })))`,
      {},
      { timeout: 10000 },
    );
    topics = JSON.parse(json);
  } catch (error) {
    console.error("admin: could not read the topics:", error.message);
    return [];
  }
  return topics;
}

module.exports = { listTopics };
