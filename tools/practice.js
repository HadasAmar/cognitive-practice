// The practice code (question banks and generators) is sent only to a running subscription (GET /api/practice.js).
// Everyone gets the rest: the pages, the section list (catalog.js), the drawings the sample exam needs (views.js)
// and the sample exam's own questions, made here ahead of time (demo-bank.js).
//
// The practice bundle is one function, handed to window.__tayPractice (practice-loader.js). It gets the public names
// in SHARED and gives back the functions in EXPORTS. checkSplit() fails the build when a file reaches across the
// line by any other name.
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const acorn = require("acorn");

const PRACTICE_FILES = ["questions.js", "irrigation.js", "extra-sections.js", "solids.js", "analogies.js", "ratios.js", "computers.js"];

// Public names the practice code reads.
const SHARED = [
  "SECTIONS", "LEVELS", "DRAW", "EXAM_SECONDS", "seenIn", "escapeXml", "isolateMath",
  "STATION_TANK", "cupsText", "V3", "VIEW_NORMALS", "inFaceDirs", "cubeSymbolMarkup", "renderCubeNet", "renderCubeView",
  "MATRIX_INK", "FRAME_SPOTS", "LINE_SEGS", "matrixPatternId", "renderMatrixCell", "renderMatrixGrid", "FLOW_SHAPE_NAMES",
];

// Practice functions the public code calls (through practice-loader.js).
const EXPORTS = [
  "questionFingerprint", "questionsForLevel", "questionKey", "shuffleChoices", "sessionDraw", "drawSessionQuestions",
  "renderNumberGrid", "pcText", "isOutput", "pcChoiceHtml", "pcAnswerHtml", "codeStepHtml", "pcFigure", "studySheetHtml",
];

// The sample exam: five questions from each of these, the same every time (app.js shows them).
const DEMO_SECTION_IDS = ["numbers", "diagram", "pairs", "cubes", "matrix", "analogies"];
const DEMO_PER_SECTION = 5;

const BROWSER = new Set([
  "window", "document", "navigator", "location", "history", "localStorage", "sessionStorage", "console", "fetch",
  "setTimeout", "clearTimeout", "setInterval", "clearInterval", "requestAnimationFrame", "cancelAnimationFrame",
  "Math", "Number", "String", "Boolean", "Array", "Object", "JSON", "Date", "Map", "Set", "WeakMap", "WeakSet",
  "Promise", "Error", "TypeError", "RegExp", "Symbol", "Intl", "URL", "URLSearchParams", "Infinity", "NaN",
  "undefined", "parseInt", "parseFloat", "isNaN", "isFinite", "encodeURIComponent", "decodeURIComponent",
  "structuredClone", "globalThis", "performance", "crypto", "btoa", "atob", "CSS", "HTMLElement", "Element",
  "Node", "Event", "CustomEvent", "KeyboardEvent", "FormData", "Blob", "matchMedia", "getComputedStyle",
  "IntersectionObserver", "ResizeObserver", "MutationObserver", "AbortController", "queueMicrotask", "alert",
  "confirm", "screen", "google", "Uint8Array", "Uint32Array", "TextEncoder", "arguments", "Reflect", "BigInt",
]);

const read = (root, file) => fs.readFileSync(path.join(root, file), "utf8");

// Names a file declares anywhere (top level or inside), and the names it reads as variables.
function names(source) {
  const ast = acorn.parse(source, { ecmaVersion: 2022 });
  const declared = new Set();
  const used = new Set();
  const top = new Set();
  const bind = (node, into) => {
    if (!node) return;
    if (node.type === "Identifier") into.add(node.name);
    else if (node.type === "ObjectPattern") node.properties.forEach((p) => bind(p.type === "RestElement" ? p.argument : p.value, into));
    else if (node.type === "ArrayPattern") node.elements.forEach((e) => bind(e, into));
    else if (node.type === "RestElement") bind(node.argument, into);
    else if (node.type === "AssignmentPattern") bind(node.left, into);
  };
  for (const s of ast.body) {
    if ((s.type === "FunctionDeclaration" || s.type === "ClassDeclaration") && s.id) top.add(s.id.name);
    if (s.type === "VariableDeclaration") s.declarations.forEach((d) => bind(d.id, top));
  }
  const walk = (node, parent, key) => {
    if (!node || typeof node.type !== "string") return;
    if (node.type === "Identifier") {
      const isProp = parent && ((parent.type === "MemberExpression" && key === "property" && !parent.computed)
        || (parent.type === "Property" && key === "key" && !parent.computed && !parent.shorthand)
        || ((parent.type === "MethodDefinition" || parent.type === "PropertyDefinition") && key === "key" && !parent.computed)
        || parent.type === "LabeledStatement" || parent.type === "BreakStatement" || parent.type === "ContinueStatement");
      if (!isProp) used.add(node.name);
      return;
    }
    if (node.type === "VariableDeclarator") bind(node.id, declared);
    if (/Function/.test(node.type)) { if (node.id) declared.add(node.id.name); node.params.forEach((p) => bind(p, declared)); }
    if (node.type === "ClassDeclaration" && node.id) declared.add(node.id.name);
    if (node.type === "CatchClause") bind(node.param, declared);
    for (const k of Object.keys(node)) {
      const v = node[k];
      if (Array.isArray(v)) v.forEach((c) => walk(c, node, k));
      else if (v && typeof v.type === "string") walk(v, node, k);
    }
  };
  walk(ast, null, null);
  return { declared, used, top };
}

// Fails when a public file reads a practice name that is not exported, or the practice code reads a public name
// that is not shared.
function checkSplit(root, publicFiles) {
  const pub = names(publicFiles.map((f) => (typeof f === "string" ? read(root, f) : f.source)).join("\n;\n"));
  const prac = names(PRACTICE_FILES.map((f) => read(root, f)).join("\n;\n"));
  const problems = [];
  for (const n of prac.used) {
    if (prac.declared.has(n) || BROWSER.has(n)) continue;
    if (!SHARED.includes(n)) problems.push(`the practice code reads ${n}${pub.top.has(n) ? " (public: add it to SHARED)" : ""}`);
  }
  for (const n of SHARED) if (!pub.top.has(n)) problems.push(`SHARED names ${n}, which no public file declares`);
  const handed = read(root, "practice-loader.js").match(/factory\(\{([^}]*)\}\)/);
  const given = handed ? handed[1].split(",").map((n) => n.trim()).filter(Boolean) : [];
  if (given.join() !== SHARED.join()) problems.push("practice-loader.js must hand the practice code exactly SHARED, in order");
  const loader = read(root, "practice-loader.js");
  for (const n of EXPORTS) if (!loader.includes(`const ${n} = practiceCall("${n}");`)) problems.push(`practice-loader.js has no ${n}`);
  for (const n of EXPORTS) if (!prac.top.has(n)) problems.push(`EXPORTS names ${n}, which the practice code does not declare`);
  for (const n of pub.used) {
    if (pub.declared.has(n) || BROWSER.has(n)) continue;
    problems.push(`a public file reads ${n}${prac.top.has(n) ? " (practice: add it to EXPORTS)" : ""}`);
  }
  if (problems.length) throw new Error(`The practice split is broken:\n  ${problems.join("\n  ")}`);
}

// The practice bundle's source, before minifying.
function practiceSource(root) {
  const body = PRACTICE_FILES.map((f) => `// ${f}\n${read(root, f)}`).join("\n;\n");
  return `window.__tayPractice && window.__tayPractice((shared) => {
const { ${SHARED.join(", ")} } = shared;
${body}
;
return { ${EXPORTS.join(", ")} };
});
`;
}

// The sample exam's questions, made by running the practice code here: const DEMO_BANK = { sectionId: [questions] }.
function demoBankSource(root, publicSources) {
  const context = vm.createContext({ console });
  // Stand-ins for the history and text helpers of store.js and app.js: a first visit, and no knowledge topics here.
  const standIns = "const seenIn = () => [];\nconst escapeXml = (text) => String(text);\nconst isolateMath = (text) => String(text);";
  vm.runInContext(`${standIns}\n${publicSources.join("\n;\n")}\n;globalThis.__shared = { ${SHARED.join(", ")} };`, context);
  let api = null;
  context.window = { __tayPractice: (factory) => { api = factory(context.__shared); } };
  vm.runInContext(practiceSource(root), context);
  const bank = {};
  for (const sectionId of DEMO_SECTION_IDS) {
    const seen = new Set();
    const pool = api.questionsForLevel(sectionId, "easy").filter((question) => {
      const finger = api.questionFingerprint(sectionId, question);
      if (seen.has(finger)) return false;
      seen.add(finger);
      return true;
    });
    const count = Math.min(DEMO_PER_SECTION, pool.length);
    const step = pool.length / count;
    bank[sectionId] = Array.from({ length: count }, (_, i) => api.shuffleChoices(sectionId, pool[Math.floor(i * step)]));
  }
  const plain = (value, where) => {
    if (value === null || ["string", "boolean"].includes(typeof value)) return;
    if (typeof value === "number") { if (!Number.isFinite(value)) throw new Error(`demo bank: ${where} is not a plain number`); return; }
    if (Array.isArray(value)) return value.forEach((v, i) => plain(v, `${where}[${i}]`));
    if (typeof value === "object" && Object.getPrototypeOf(Object.getPrototypeOf(value)) === null) {
      return Object.entries(value).forEach(([k, v]) => plain(v, `${where}.${k}`));
    }
    throw new Error(`demo bank: ${where} does not survive JSON`);
  };
  plain(bank, "bank");
  const json = JSON.stringify(bank);
  return `// Made by tools/practice.js: the sample exam's questions.\nconst DEMO_BANK = ${json};\n`;
}

module.exports = { PRACTICE_FILES, SHARED, EXPORTS, DEMO_SECTION_IDS, DEMO_PER_SECTION, checkSplit, practiceSource, demoBankSource };
