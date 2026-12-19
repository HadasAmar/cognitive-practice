// The public build of the site: every script from index.html (in order) in one file, minified (terser) and
// obfuscated (javascript-obfuscator), without comments or source maps.
//   npm run build   →   dist/: index.html, app.<hash>.js, the stylesheets, contact.js and share.js
// dist/ is what the server serves (unless DEV=1). The source scripts are never published.
// Note: code that runs in a browser can always be read by someone determined. This makes copying it slow and
// unrewarding; it is not a lock. The real protection is on the server (passwords, sessions, rate limits, headers).
const fs = require("fs");
const path = require("path");
const { createHash } = require("crypto");
const { minify } = require("terser");
const JavaScriptObfuscator = require("javascript-obfuscator");

const ROOT = path.join(__dirname, "..");
const DIST = path.join(ROOT, "dist");
const STYLES = ["styles.css", "footer.css", "pages.css", "share.css"];

async function main() {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const tagRe = /[ \t]*<script src="([\w-]+\.js)(?:\?[^"]*)?"><\/script>\r?\n?/g;
  const files = [...html.matchAll(tagRe)].map((m) => m[1]);
  if (!files.length || !files.includes("app.js")) throw new Error("index.html: expected the site's scripts");

  // One function scope: nothing of the site is left on window except what the code puts there itself
  // (window.Auth, window.onAuthChange), so every other name can be renamed.
  const source = `(() => {\n${files.map((f) => `// ${f}\n${fs.readFileSync(path.join(ROOT, f), "utf8")}`).join("\n;\n")}\n})();\n`;
  const min = await minify(source, {
    ecma: 2020,
    compress: { passes: 2 },
    mangle: { toplevel: true },
    format: { comments: false },
    sourceMap: false,
  });
  const code = JavaScriptObfuscator.obfuscate(min.code, {
    compact: true,
    target: "browser",
    identifierNamesGenerator: "hexadecimal",
    stringArray: true,
    stringArrayEncoding: ["base64"],
    stringArrayThreshold: 0.75,
    stringArrayRotate: true,
    stringArrayShuffle: true,
    splitStrings: false,
    controlFlowFlattening: false, // keeps the screens fast
    deadCodeInjection: false,
    selfDefending: false,
    unicodeEscapeSequence: false,
    sourceMap: false,
  }).getObfuscatedCode();

  const hash = createHash("sha256").update(code).digest("hex").slice(0, 10);
  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(DIST, { recursive: true });
  fs.writeFileSync(path.join(DIST, `app.${hash}.js`), code);

  // The page: one script instead of five, no comments (except the footer's marker, which the server fills).
  let page = html.replace(tagRe, "");
  page = page.replace(/<!--(?!site-footer-->)[\s\S]*?-->\r?\n?/g, "");
  page = page.replace("</body>", `  <script src="app.${hash}.js"></script>\n</body>`);
  fs.writeFileSync(path.join(DIST, "index.html"), page);

  for (const file of STYLES) fs.copyFileSync(path.join(ROOT, file), path.join(DIST, file));
  // The information pages load these on their own (share.js is also inside the site's one script).
  for (const file of ["contact.js", "share.js"]) {
    const page = await minify(fs.readFileSync(path.join(ROOT, file), "utf8"), { format: { comments: false } });
    fs.writeFileSync(path.join(DIST, file), page.code);
  }

  const kb = (n) => `${Math.round(n / 1024)}KB`;
  console.log(`build: ${files.join(", ")} → dist/app.${hash}.js (${kb(source.length)} → ${kb(code.length)})`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
