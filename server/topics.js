// The practice topics (id and title), read from the site's own question files, so the admin area always shows the
// same names as the site. The files run in an empty sandbox; only plain text comes back.
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.join(__dirname, "..");
let topics = null;

function listTopics() {
  if (topics) return topics;
  try {
    const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
    const files = [...html.matchAll(/<script src="([\w-]+\.js)(?:\?[^"]*)?"><\/script>/g)].map((match) => match[1]);
    // Everything that loads before app.js defines topics and questions.
    const source = files
      .slice(0, files.indexOf("app.js"))
      .map((file) => fs.readFileSync(path.join(ROOT, file), "utf8"))
      .join("\n;\n");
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
