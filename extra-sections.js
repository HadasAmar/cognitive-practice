// Generated sections: cube nets (mental folding), shape matrices and number grids.
// Both banks are deterministic, and every answer is computed — never hand-written.

SECTIONS.push(
  {
    id: "cubes",
    title: "פריסות קובייה",
    blurb: "מקפלים את הפריסה בראש ומגלים איזו קובייה אפשר לקבל.",
    instruction: "דמייני שאת מקפלת את הפריסה לקובייה כשהציורים פונים החוצה. בכל אפשרות רואים שלוש פאות, אבל רק אחת באמת אפשרית — שימי לב לפאות נגדיות, לסדר סביב הפינה ולכיוון הסימנים.",
    seconds: 160,
  },
  {
    id: "matrix",
    title: "מטריצות",
    blurb: "לוח 3×3 של צורות. מצליחה לזהות איזו משבצת חסרה?",
    instruction: "חפשי את החוק שמסדר את הלוח לאורך השורות והעמודות: סוג הצורה, כמות, מילוי, חיצים שמסתובבים, נקודות שזזות או קווים שמתחברים ומתבטלים. הכי קל לבדוק כל רכיב בנפרד.",
    seconds: 160,
  },
  {
    id: "grid",
    title: "לוח מספרים",
    blurb: "לוח של מספרים מעורבבים. איזה מספר נעלם?",
    instruction: "כל המספרים בטווח שכתוב למעלה נמצאים בלוח בערבוביה — חוץ מאחד. נסי לתפוס אותו כמה שיותר מהר.",
    seconds: 140,
  },
);
EXAM_SECONDS.cubes = 130;
EXAM_SECONDS.matrix = 130;
EXAM_SECONDS.grid = 110;
QUESTIONS.cubes = [];
QUESTIONS.matrix = [];
QUESTIONS.grid = [];

// Speed-and-accuracy sheets, matching the real exam: one table, mark every row, two minutes.
SECTIONS.push(
  {
    id: "speed-numbers",
    title: "זריזות ודיוק במספרים",
    blurb: "טבלה של מספרים ארוכים. בכל שורה מסמנים אם שני המספרים זהים.",
    instruction: "לפנייך שתי עמודות של מספרים. בכל שורה סמני ✓ אם הם זהים ו־✕ אם יש הבדל, גם של ספרה אחת. יש שתי דקות לכל הטבלה.",
    seconds: 120,
    fixedTime: true,
    sheet: true,
    sheetEasy: 12,
    sheetHard: 15,
    sheetExam: 15,
  },
  {
    id: "speed-names",
    title: "זריזות ודיוק בשמות",
    blurb: "טבלה של שמות. בכל שורה מסמנים אם שני השמות זהים.",
    instruction: "לפנייך שתי עמודות של שמות. בכל שורה סמני ✓ אם הם זהים ו־✕ אם יש הבדל, גם של אות אחת. יש שתי דקות לכל הטבלה.",
    seconds: 120,
    fixedTime: true,
    sheet: true,
    sheetEasy: 12,
    sheetHard: 15,
    sheetExam: 15,
  },
);
EXAM_SECONDS["speed-numbers"] = 120;
EXAM_SECONDS["speed-names"] = 120;
QUESTIONS["speed-numbers"] = [];
QUESTIONS["speed-names"] = [];

// Exam-style instruction items: two letter-count differences, then a cell in a table.
SECTIONS.push({
  id: "instructions",
  title: "הבנת הוראות",
  blurb: "שורת מילים, שני חישובים, ואז מוצאים את התא הנכון בטבלה.",
  instruction: "המילה הראשונה מימין היא זו שבקצה הימני. הטורים בטבלה ממוספרים מימין לשמאל. קודם מחשבים את שני ההפרשים, ורק אחר כך נכנסים לטבלה ובוחרים את אות השורה.",
  seconds: 480,
  session: {
    easy: { examples: 2, test: 6 },
    hard: { examples: 2, test: 6 },
    exam: { examples: 0, test: 6 },
  },
});
EXAM_SECONDS.instructions = 420;
QUESTIONS.instructions = [];

function makeSeededRandom(seed) {
  let state = seed | 0;
  return function rand() {
    state = (state + 0x6d2b79f5) | 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------------------------------------------------------- cube nets

const CUBE_SYMBOLS = {
  circle: { name: "עיגול", sym: 4 },
  ring: { name: "טבעת", sym: 4 },
  square: { name: "ריבוע", sym: 4 },
  plus: { name: "פלוס", sym: 4 },
  cross: { name: "איקס", sym: 4 },
  diamond: { name: "מעוין", sym: 4 },
  dots: { name: "ארבע נקודות", sym: 4 },
  arrow: { name: "חץ", sym: 1 },
  corner: { name: "משולש פינתי", sym: 1 },
  ell: { name: "צורת L", sym: 1 },
  bar: { name: "פס", sym: 2 },
  half: { name: "חצי עיגול", sym: 1 },
  edgeDot: { name: "נקודה בקצה", sym: 1 },
};
const CUBE_COLORS = ["#d9573a", "#2e6f9e", "#2f8f62", "#d9a21b", "#7a5ba6", "#c2577f"];
const CUBE_COLOR_NAMES = ["אדום", "כחול", "ירוק", "כתום", "סגול", "ורוד"];

// The 11 nets of a cube, as [col, row] cells.
const CUBE_NETS = [
  [[0, 1], [1, 1], [2, 1], [3, 1], [0, 0], [0, 2]],
  [[0, 1], [1, 1], [2, 1], [3, 1], [0, 0], [1, 2]],
  [[0, 1], [1, 1], [2, 1], [3, 1], [0, 0], [2, 2]],
  [[0, 1], [1, 1], [2, 1], [3, 1], [0, 0], [3, 2]],
  [[0, 1], [1, 1], [2, 1], [3, 1], [1, 0], [1, 2]],
  [[0, 1], [1, 1], [2, 1], [3, 1], [1, 0], [2, 2]],
  [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [1, 2]],
  [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [2, 2]],
  [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [3, 2]],
  [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]],
  [[0, 0], [1, 0], [2, 0], [2, 1], [3, 1], [4, 1]],
];

const V3 = {
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  eq: (a, b) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2],
  neg: (a) => [-a[0], -a[1], -a[2]],
};
function matMul(a, b) {
  return a.map((row) => [0, 1, 2].map((j) => row[0] * b[0][j] + row[1] * b[1][j] + row[2] * b[2][j]));
}
function matVec(m, v) {
  return m.map((row) => row[0] * v[0] + row[1] * v[1] + row[2] * v[2]);
}
function matT(m) {
  return [0, 1, 2].map((i) => [0, 1, 2].map((j) => m[j][i]));
}
// Rotation that brings world direction d (in the floor plane) up to +Z.
function rollMatrix(d) {
  const k = V3.cross(d, [0, 0, 1]);
  return [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((_, i) => {
    const col = (v) => {
      const kv = V3.cross(k, v);
      const kk = V3.dot(k, v);
      return [kv[0] + k[0] * kk, kv[1] + k[1] * kk, kv[2] + k[2] * kk];
    };
    return [col([1, 0, 0])[i], col([0, 1, 0])[i], col([0, 0, 1])[i]];
  });
}
const PAPER_UP = [[0, 1, 0], [1, 0, 0], [0, -1, 0], [-1, 0, 0]];

// Fold a net: each cell becomes a body face with a body normal and the body direction
// of the drawing's "up". The net lies printed-side up; the cube folds underneath it.
function foldNet(cells, rotations) {
  const index = new Map(cells.map(([c, r], i) => [`${c},${r}`, i]));
  const faces = new Array(cells.length);
  const identity = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const queue = [[0, identity]];
  const seen = new Set([0]);
  while (queue.length) {
    const [i, R] = queue.shift();
    const Rt = matT(R);
    faces[i] = { normal: matVec(Rt, [0, 0, 1]), up: matVec(Rt, PAPER_UP[rotations[i]]) };
    const [c, r] = cells[i];
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dc, dr]) => {
      const j = index.get(`${c + dc},${r + dr}`);
      if (j === undefined || seen.has(j)) return;
      seen.add(j);
      queue.push([j, matMul(rollMatrix([dc, -dr, 0]), R)]);
    });
  }
  return faces;
}

function allRotations() {
  const out = [];
  const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  perms.forEach((p) => {
    for (let s = 0; s < 8; s += 1) {
      const m = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
      p.forEach((col, row) => { m[row][col] = (s >> row) & 1 ? -1 : 1; });
      const det = m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1])
        - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0])
        + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
      if (det === 1) out.push(m);
    }
  });
  return out;
}
const CUBE_ROTATIONS = allRotations();
const VIEW_NORMALS = [[0, 0, 1], [1, 0, 0], [0, 1, 0]];

// The four in-face directions of a visible face, in a fixed cyclic order.
function inFaceDirs(n) {
  const start = n[2] !== 0 ? [0, 1, 0] : [0, 0, 1];
  const dirs = [start];
  for (let i = 1; i < 4; i += 1) dirs.push(V3.cross(n, dirs[i - 1]));
  return dirs;
}

// A view = for each visible world face (top, +x, +y): which net cell and its up index.
function viewFromRotation(V, faces) {
  return VIEW_NORMALS.map((N) => {
    const cell = faces.findIndex((face) => V3.eq(matVec(V, face.normal), N));
    const up = matVec(V, faces[cell].up);
    const idx = inFaceDirs(N).findIndex((dir) => V3.eq(dir, up));
    return { cell, idx };
  });
}
function viewSignature(view, symbols) {
  return view.map(({ cell, idx }) => {
    const turns = 4 / CUBE_SYMBOLS[symbols[cell]].sym;
    return `${cell}:${idx % turns}`;
  }).join("|");
}

function transformNet(cells, rand) {
  const turns = Math.floor(rand() * 4);
  const mirror = rand() < 0.5;
  let out = cells.map(([c, r]) => [mirror ? -c : c, r]);
  for (let t = 0; t < turns; t += 1) out = out.map(([c, r]) => [-r, c]);
  const minC = Math.min(...out.map((cell) => cell[0]));
  const minR = Math.min(...out.map((cell) => cell[1]));
  return out.map(([c, r]) => [c - minC, r - minR]);
}

function buildCubeQuestion(rand, level) {
  const netPool = level === "easy" ? [0, 1, 4, 5, 6] : CUBE_NETS.map((_, i) => i);
  const base = CUBE_NETS[netPool[Math.floor(rand() * netPool.length)]];
  const cells = transformNet(base, rand);
  const symmetric = ["circle", "ring", "square", "plus", "cross", "diamond", "dots"];
  const oriented = ["arrow", "corner", "ell", "bar", "half", "edgeDot"];
  const pickFrom = (list, n) => {
    const copy = list.slice();
    const out = [];
    while (out.length < n) out.push(copy.splice(Math.floor(rand() * copy.length), 1)[0]);
    return out;
  };
  const symbols = level === "easy"
    ? pickFrom(symmetric, 6)
    : pickFrom(oriented, 4).concat(pickFrom(symmetric, 2)).sort(() => rand() - 0.5);
  const colors = level === "easy" ? pickFrom(CUBE_COLORS, 6) : new Array(6).fill("#1c1b19");
  const rotations = cells.map(() => (level === "easy" ? 0 : Math.floor(rand() * 4)));
  const faces = foldNet(cells, rotations);

  const valid = new Set(CUBE_ROTATIONS.map((V) => viewSignature(viewFromRotation(V, faces), symbols)));
  const correctView = viewFromRotation(CUBE_ROTATIONS[Math.floor(rand() * CUBE_ROTATIONS.length)], faces);
  const opposite = (cell) => faces.findIndex((face) => V3.eq(face.normal, V3.neg(faces[cell].normal)));

  const candidates = [];
  for (let tries = 0; tries < 200 && candidates.length < 3; tries += 1) {
    const view = correctView.map((entry) => ({ ...entry }));
    const kind = Math.floor(rand() * 3);
    const a = Math.floor(rand() * 3);
    const b = (a + 1 + Math.floor(rand() * 2)) % 3;
    if (kind === 0) {
      view[a].idx = (view[a].idx + 1 + Math.floor(rand() * 3)) % 4;
    } else if (kind === 1) {
      [view[a].cell, view[b].cell] = [view[b].cell, view[a].cell];
    } else {
      view[a] = { cell: opposite(view[b].cell), idx: Math.floor(rand() * 4) };
    }
    const sig = viewSignature(view, symbols);
    if (valid.has(sig)) continue;
    if (candidates.some((item) => viewSignature(item.view, symbols) === sig)) continue;
    const showsOpposite = view.some((x, i) => view.some((y, j) => i < j && opposite(x.cell) === y.cell));
    candidates.push({ view, reason: showsOpposite ? "opposite" : "order" });
  }
  if (candidates.length < 3) return null;

  const answer = Math.floor(rand() * 4);
  const choices = candidates.map((item) => item.view);
  choices.splice(answer, 0, correctView);
  const reasons = candidates.map((item) => item.reason);
  reasons.splice(answer, 0, "ok");

  const faceName = (cell) => (level === "easy"
    ? `${CUBE_SYMBOLS[symbols[cell]].name} ${CUBE_COLOR_NAMES[CUBE_COLORS.indexOf(colors[cell])]}`
    : CUBE_SYMBOLS[symbols[cell]].name);
  const pairs = [];
  faces.forEach((_, cell) => {
    const opp = opposite(cell);
    if (cell < opp) pairs.push(`${faceName(cell)} ↔ ${faceName(opp)}`);
  });
  const notes = reasons.map((reason, i) => {
    if (reason === "opposite") return `באפשרות ${i + 1} מופיעות יחד שתי פאות שבכלל אמורות להיות נגדיות.`;
    if (reason === "order") return `באפשרות ${i + 1} סדר הפאות סביב הפינה או כיוון הסימן לא מסתדרים עם הקיפול.`;
    return null;
  }).filter(Boolean);

  return {
    level,
    cells,
    symbols,
    colors,
    rotations,
    choices,
    answer,
    key: `cubes:${JSON.stringify([cells, symbols, rotations, choices])}`,
    explain: `פאות נגדיות: ${pairs.join(" · ")}. ${notes.join(" ")}`,
  };
}

function cubeSymbolMarkup(name, color) {
  const s = `stroke="${color}" stroke-width="2.2" vector-effect="non-scaling-stroke" fill="none"`;
  const f = `fill="${color}"`;
  switch (name) {
    case "circle": return `<circle r="0.55" ${f}/>`;
    case "ring": return `<circle r="0.55" ${s}/>`;
    case "square": return `<rect x="-0.5" y="-0.5" width="1" height="1" ${f}/>`;
    case "plus": return `<path d="M-0.2 -0.7H0.2V-0.2H0.7V0.2H0.2V0.7H-0.2V0.2H-0.7V-0.2H-0.2Z" ${f}/>`;
    case "cross": return `<path d="M-0.6 -0.6L0.6 0.6M0.6 -0.6L-0.6 0.6" stroke="${color}" stroke-width="4" vector-effect="non-scaling-stroke"/>`;
    case "diamond": return `<path d="M0 -0.7L0.7 0L0 0.7L-0.7 0Z" ${f}/>`;
    case "dots": return [[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="0.2" ${f}/>`).join("");
    case "arrow": return `<path d="M0 -0.75L0.5 -0.1H0.18V0.7H-0.18V-0.1H-0.5Z" ${f}/>`;
    case "corner": return `<path d="M-0.7 -0.7H0.7L-0.7 0.7Z" ${f}/>`;
    case "ell": return `<path d="M-0.6 -0.7H-0.25V0.35H0.6V0.7H-0.6Z" ${f}/>`;
    case "bar": return `<rect x="-0.7" y="-0.16" width="1.4" height="0.32" ${f}/>`;
    case "half": return `<path d="M-0.6 0.15A0.6 0.6 0 0 1 0.6 0.15Z" ${f}/>`;
    case "edgeDot": return `<circle cx="0" cy="-0.5" r="0.25" ${f}/>`;
    default: return "";
  }
}

function renderCubeNet(question) {
  const size = 46;
  const cols = Math.max(...question.cells.map((cell) => cell[0])) + 1;
  const rows = Math.max(...question.cells.map((cell) => cell[1])) + 1;
  const parts = question.cells.map(([c, r], i) => {
    const x = c * size;
    const y = r * size;
    return `
      <rect x="${x}" y="${y}" width="${size}" height="${size}" fill="#ffffff" stroke="#1c1b19" stroke-width="1.4"/>
      <g transform="translate(${x + size / 2} ${y + size / 2}) scale(${size * 0.36}) rotate(${question.rotations[i] * 90})">
        ${cubeSymbolMarkup(question.symbols[i], question.colors[i])}
      </g>`;
  }).join("");
  return `<svg class="cube-net" viewBox="-4 -4 ${cols * size + 8} ${rows * size + 8}" role="img" aria-label="פריסת קובייה">${parts}</svg>`;
}

function renderCubeView(question, view) {
  const S = 52;
  const P = ([x, y, z]) => [(x - y) * S * 0.866, (x + y) * S * 0.5 - z * S];
  const centers = [[0.5, 0.5, 1], [1, 0.5, 0.5], [0.5, 1, 0.5]];
  const corners = [
    [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]],
    [[1, 0, 1], [1, 1, 1], [1, 1, 0], [1, 0, 0]],
    [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]],
  ];
  const shade = ["#ffffff", "#f1ebe1", "#e3dccf"];
  const parts = VIEW_NORMALS.map((N, i) => {
    const { cell, idx } = view[i];
    const up = inFaceDirs(N)[idx];
    const right = V3.cross(up, N);
    const k = 0.36;
    const [rx, ry] = P(right);
    const [ux, uy] = P(V3.neg(up));
    const [cx, cy] = P(centers[i]);
    const poly = corners[i].map((p) => P(p).join(",")).join(" ");
    return `
      <polygon points="${poly}" fill="${shade[i]}" stroke="#1c1b19" stroke-width="1.4" stroke-linejoin="round"/>
      <g transform="matrix(${rx * k} ${ry * k} ${ux * k} ${uy * k} ${cx} ${cy})">
        ${cubeSymbolMarkup(question.symbols[cell], question.colors[cell])}
      </g>`;
  }).join("");
  return `<svg class="cube-view" viewBox="-50 -58 100 112" role="img" aria-label="קובייה">${parts}</svg>`;
}

// ---------------------------------------------------------------- shape matrices
// Several puzzle kinds share one 3×3 board; each cell carries a `kind` for rendering.

const MATRIX_SHAPES = {
  circle: "עיגולים",
  square: "ריבועים",
  triangle: "משולשים",
  diamond: "מעוינים",
  hexagon: "משושים",
};
const MATRIX_FILLS = ["ריקים", "מפוספסים", "מלאים"];
const MATRIX_ATTRS = { shape: "צורה", count: "מספר", fill: "מילוי" };
const MATRIX_RULE_TEXT = {
  constant: "זהה בכל המשבצות",
  rowConst: "קבוע לאורך כל שורה",
  colConst: "קבוע לאורך כל עמודה",
  latin: "בכל שורה ובכל עמודה מופיע כל סוג פעם אחת",
};

function matrixRuleValue(rule, r, c, values) {
  if (rule.type === "constant") return values[0];
  if (rule.type === "rowConst") return values[r];
  if (rule.type === "colConst") return values[c];
  return values[(r * rule.s + c * rule.t) % 3];
}

// Which values for the missing cell keep the attribute consistent with any known rule.
function matrixPredictions(grid, attr, pool) {
  const out = new Set();
  pool.forEach((v) => {
    const g = grid.map((row) => row.map((cell) => (cell ? cell[attr] : v)));
    const rows = g;
    const cols = [0, 1, 2].map((c) => g.map((row) => row[c]));
    const same = (line) => line.every((x) => x === line[0]);
    const distinct = (line) => new Set(line).size === 3;
    const fits = same(g.flat())
      || rows.every(same)
      || cols.every(same)
      || (rows.every(distinct) && cols.every(distinct));
    if (fits) out.add(v);
  });
  return out;
}

const matrixSig = (cell) => JSON.stringify(cell);

function finishMatrixQuestion(rand, level, grid, distractors, explain) {
  const optionCount = level === "hard" ? 6 : 4;
  const answerCell = grid[2][2];
  const options = [answerCell];
  const seen = new Set([matrixSig(answerCell)]);
  distractors.forEach((cell) => {
    const sig = matrixSig(cell);
    if (options.length >= optionCount || seen.has(sig)) return;
    seen.add(sig);
    options.push(cell);
  });
  if (options.length < optionCount) return null;
  const choices = options.slice().sort(() => rand() - 0.5);
  const visible = grid.map((row, r) => row.map((cell, c) => (r === 2 && c === 2 ? null : cell)));
  return {
    level,
    grid: visible,
    choices,
    answer: choices.findIndex((cell) => matrixSig(cell) === matrixSig(answerCell)),
    key: `matrix:${JSON.stringify(visible)}`,
    explain,
  };
}

// --- kind 1: shape / count / fill attributes
function buildAttrMatrix(rand, level) {
  const hard = level === "hard";
  const pick = (list) => list[Math.floor(rand() * list.length)];
  const shuffle = (list) => list.slice().sort(() => rand() - 0.5);
  const shapePool = shuffle(Object.keys(MATRIX_SHAPES)).slice(0, 3);
  const pools = { shape: shapePool, count: shuffle([1, 2, 3]), fill: shuffle([0, 1, 2]) };
  const latin = () => ({ type: "latin", s: 1 + Math.floor(rand() * 2), t: 1 + Math.floor(rand() * 2) });

  const rules = {};
  const attrs = shuffle(Object.keys(MATRIX_ATTRS));
  if (hard) {
    rules[attrs[0]] = latin();
    rules[attrs[1]] = latin();
    rules[attrs[2]] = pick([latin(), { type: "rowConst" }, { type: "colConst" }]);
  } else {
    rules[attrs[0]] = { type: "rowConst" };
    rules[attrs[1]] = pick([{ type: "colConst" }, latin()]);
    rules[attrs[2]] = { type: "constant" };
  }
  if (rules.count.type === "colConst") pools.count = [1, 2, 3];

  const grid = [0, 1, 2].map((r) => [0, 1, 2].map((c) => ({
    kind: "attr",
    shape: matrixRuleValue(rules.shape, r, c, pools.shape),
    count: matrixRuleValue(rules.count, r, c, pools.count),
    fill: matrixRuleValue(rules.fill, r, c, pools.fill),
  })));
  const answerCell = grid[2][2];
  const visible = grid.map((row, r) => row.map((cell, c) => (r === 2 && c === 2 ? null : cell)));
  for (const attr of Object.keys(MATRIX_ATTRS)) {
    const pred = matrixPredictions(visible, attr, attr === "shape" ? shapePool : attr === "count" ? [1, 2, 3] : [0, 1, 2]);
    if (pred.size !== 1 || !pred.has(answerCell[attr])) return null;
  }
  if (new Set(grid.flat().map(matrixSig)).size < 6) return null;

  const alternatives = { shape: shapePool, count: [1, 2, 3], fill: [0, 1, 2] };
  const tweaks = [];
  Object.keys(MATRIX_ATTRS).forEach((attr) => {
    alternatives[attr].forEach((v) => { if (v !== answerCell[attr]) tweaks.push({ ...answerCell, [attr]: v }); });
  });
  const distractors = shuffle(tweaks).concat([grid[2][1], grid[1][2]]);
  for (let i = 0; i < 40; i += 1) {
    distractors.push({ kind: "attr", shape: pick(shapePool), count: pick([1, 2, 3]), fill: pick([0, 1, 2]) });
  }
  const ruleLines = Object.keys(MATRIX_ATTRS).map((attr) => `${MATRIX_ATTRS[attr]}: ${MATRIX_RULE_TEXT[rules[attr].type]}.`);
  return finishMatrixQuestion(rand, level, grid, distractors,
    `${ruleLines.join(" ")} לכן החסר: ${answerCell.count} ${MATRIX_SHAPES[answerCell.shape]} ${MATRIX_FILLS[answerCell.fill]}.`);
}

// --- kinds 2+3: rotating arrows / dots walking around the frame (steps mod 8)
function stepText(step, unit) {
  const s = ((step % 8) + 8) % 8;
  if (s === 0) return unit === "deg" ? "לא זז" : "לא זזה";
  if (s === 4) return unit === "deg" ? "מסתובב ב־180°" : "זזה 4 צעדים";
  const cw = s < 4;
  const k = cw ? s : 8 - s;
  const dir = cw ? "עם כיוון השעון" : "נגד כיוון השעון";
  return unit === "deg" ? `מסתובב ב־${k * 45}° ${dir}` : `זזה ${k === 1 ? "צעד אחד" : `${k} צעדים`} ${dir}`;
}

function buildCycleMatrix(rand, level, kind) {
  const hard = level === "hard";
  const n = hard ? 2 : 1;
  const steps = [1, 2, 3, 5, 6, 7];
  const pick = (list) => list[Math.floor(rand() * list.length)];
  const movers = Array.from({ length: n }, () => ({
    start: Math.floor(rand() * 8),
    a: pick(steps),
    b: hard ? pick([0, ...steps]) : pick([0, 0, ...steps]),
  }));
  if (hard && movers[0].a === movers[1].a && movers[0].b === movers[1].b) return null;
  const at = (m, r, c) => (m.start + r * m.b + c * m.a) % 8;
  const grid = [0, 1, 2].map((r) => [0, 1, 2].map((c) => ({ kind, pos: movers.map((m) => at(m, r, c)) })));
  if (kind === "dots" && grid.flat().some((cell) => cell.pos.length > 1 && cell.pos[0] === cell.pos[1])) return null;

  const answer = grid[2][2].pos;
  const distractors = [];
  const variants = [1, -1, 2, -2, 4, 3, -3];
  for (let i = 0; i < n; i += 1) {
    variants.forEach((d) => {
      const pos = answer.slice();
      pos[i] = (pos[i] + d + 8) % 8;
      distractors.push({ kind, pos });
    });
  }
  if (n === 2) {
    distractors.push({ kind, pos: [answer[1], answer[0]] });
    variants.forEach((d) => distractors.push({ kind, pos: answer.map((p) => (p + d + 8) % 8) }));
  }
  distractors.push(grid[2][1], grid[1][2]);
  distractors.sort(() => rand() - 0.5);
  if (kind === "dots" && n === 2) {
    for (let i = distractors.length - 1; i >= 0; i -= 1) {
      if (distractors[i].pos[0] === distractors[i].pos[1]) distractors.splice(i, 1);
    }
  }

  const names = kind === "arrows" ? ["החץ הארוך", "החץ הקצר (האדום)"] : ["הנקודה השחורה", "הנקודה הלבנה"];
  const single = kind === "arrows" ? "החץ" : "הנקודה";
  const unit = kind === "arrows" ? "deg" : "steps";
  const lines = movers.map((m, i) => {
    const who = n === 1 ? single : names[i];
    const down = m.b === 0 ? "ובין השורות לא משתנה" : `ובכל שורה למטה ${stepText(m.b, unit)}`;
    return `${who}: בכל משבצת ימינה ${stepText(m.a, unit)}, ${down}.`;
  });
  const intro = kind === "dots" ? "הנקודות מתקדמות לאורך 8 המשבצות שבשולי המסגרת. " : "";
  return finishMatrixQuestion(rand, level, grid, distractors, intro + lines.join(" "));
}

// --- kind 4: line overlays (third = combination of the first two)
const OVERLAY_OPS = {
  or: { f: (a, b) => a | b, text: "כל הקווים של שתיהן יחד" },
  xor: { f: (a, b) => a ^ b, text: "רק הקווים שמופיעים באחת מהן (קווים משותפים נעלמים)" },
  and: { f: (a, b) => a & b, text: "רק הקווים המשותפים לשתיהן" },
  minus: { f: (a, b) => a & ~b, text: "הקווים של הראשונה פחות הקווים של השנייה" },
};
const popcount = (m) => { let k = 0; for (let x = m; x; x &= x - 1) k += 1; return k; };

function buildOverlayMatrix(rand, level) {
  const hard = level === "hard";
  const opId = hard ? ["xor", "and", "minus", "or"][Math.floor(rand() * 4)] : ["or", "xor"][Math.floor(rand() * 2)];
  const byCols = rand() < 0.5;
  const op = OVERLAY_OPS[opId];
  const randomMask = () => {
    let m = 0;
    const k = 2 + Math.floor(rand() * (hard ? 3 : 2));
    while (popcount(m) < k) m |= 1 << Math.floor(rand() * 8);
    return m;
  };
  const lines = [0, 1, 2].map(() => {
    const a = randomMask();
    const b = randomMask();
    return [a, b, op.f(a, b) & 255];
  });
  if (lines.some(([a, b, c]) => c === 0 || c === a || c === b)) return null;
  const grid = [0, 1, 2].map((r) => [0, 1, 2].map((c) => ({ kind: "lines", mask: byCols ? lines[c][r] : lines[r][c] })));

  // Every op/direction that explains both full lines must give the same answer.
  const answer = grid[2][2].mask;
  const preds = new Set();
  [false, true].forEach((cols) => {
    const line = (i) => [0, 1, 2].map((j) => (cols ? grid[j][i].mask : grid[i][j].mask));
    Object.values(OVERLAY_OPS).forEach((o) => {
      if ([0, 1].every((i) => { const [a, b, c] = line(i); return (o.f(a, b) & 255) === c; })) {
        const [a, b] = line(2);
        preds.add(o.f(a, b) & 255);
      }
    });
  });
  if (preds.size !== 1 || !preds.has(answer)) return null;

  const [a, b] = byCols ? [grid[0][2].mask, grid[1][2].mask] : [grid[2][0].mask, grid[2][1].mask];
  const distractors = Object.values(OVERLAY_OPS).map((o) => o.f(a, b) & 255);
  for (let bit = 0; bit < 8; bit += 1) distractors.push(answer ^ (1 << bit));
  const cells = distractors.filter((m) => m !== 0).map((mask) => ({ kind: "lines", mask }));
  cells.sort(() => rand() - 0.5);
  const where = byCols ? "המשבצת התחתונה בכל עמודה" : "המשבצת השלישית (מימין) בכל שורה";
  return finishMatrixQuestion(rand, level, grid, cells, `${where} = ${op.text}.`);
}

// --- kind 5: counting (third = sum / difference of the first two)
function buildSumMatrix(rand, level) {
  const hard = level === "hard";
  const byCols = rand() < 0.5;
  const sub = hard && rand() < 0.5;
  const shapes = Object.keys(MATRIX_SHAPES).sort(() => rand() - 0.5);
  const lines = [0, 1, 2].map(() => {
    if (sub) { const c = 1 + Math.floor(rand() * 4); const b = 1 + Math.floor(rand() * 4); return [b + c, b, c]; }
    const a = 1 + Math.floor(rand() * 4); const b = 1 + Math.floor(rand() * 4); return [a, b, a + b];
  });
  if (lines.some(([a, b, c]) => c > 8 || a > 8)) return null;
  const grid = [0, 1, 2].map((r) => [0, 1, 2].map((c) => {
    const [li, pos] = byCols ? [c, r] : [r, c];
    return { kind: "attr", shape: shapes[li], count: lines[li][pos], fill: 2 };
  }));

  const answer = grid[2][2].count;
  const ops = [(x, y) => x + y, (x, y) => x - y, (x, y) => y - x];
  const preds = new Set();
  [false, true].forEach((cols) => {
    const line = (i) => [0, 1, 2].map((j) => (cols ? grid[j][i].count : grid[i][j].count));
    ops.forEach((o) => {
      if ([0, 1].every((i) => { const [x, y, z] = line(i); return o(x, y) === z; })) preds.add(o(...line(2).slice(0, 2)));
    });
  });
  matrixPredictions(grid.map((row, r) => row.map((cell, c) => (r === 2 && c === 2 ? null : cell))), "count", [1, 2, 3, 4, 5, 6, 7, 8])
    .forEach((v) => preds.add(v));
  if (preds.size !== 1 || !preds.has(answer)) return null;

  const distractors = [1, -1, 2, -2, 3, -3].map((d) => answer + d).filter((v) => v >= 1 && v <= 8)
    .sort(() => rand() - 0.5)
    .map((count) => ({ ...grid[2][2], count }));
  distractors.push({ ...grid[2][2], shape: shapes[3] }, { ...grid[2][2], shape: shapes[4] });
  const where = byCols ? "בכל עמודה" : "בכל שורה";
  const rule = sub
    ? (byCols ? "מספר הצורות למטה = העליונה פחות האמצעית" : "מספר הצורות בשלישית = הראשונה פחות השנייה")
    : (byCols ? "מספר הצורות למטה = העליונה ועוד האמצעית" : "מספר הצורות בשלישית = הראשונה ועוד השנייה");
  const order = byCols ? "" : " (משמאל לימין)";
  return finishMatrixQuestion(rand, level, grid, distractors, `${where}${order}: ${rule}. ולכן החסר הוא ${answer} ${MATRIX_SHAPES[grid[2][2].shape]}.`);
}

const MATRIX_KINDS = ["attr", "arrows", "dots", "lines", "sum"];

function buildMatrixQuestion(rand, level, kind) {
  if (kind === "attr") return buildAttrMatrix(rand, level);
  if (kind === "arrows" || kind === "dots") return buildCycleMatrix(rand, level, kind);
  if (kind === "lines") return buildOverlayMatrix(rand, level);
  return buildSumMatrix(rand, level);
}

const MATRIX_INK = "#1c1b19";
const FRAME_SPOTS = [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [1, 2], [0, 2], [0, 1]];
const LINE_SEGS = [
  [14, 14, 70, 14], [14, 70, 70, 70], [14, 14, 14, 70], [70, 14, 70, 70],
  [14, 14, 70, 70], [70, 14, 14, 70], [42, 14, 42, 70], [14, 42, 70, 42],
];

let matrixPatternId = 0;
function renderMatrixCell(cell, size = 84) {
  const open = `<svg class="matrix-cell" viewBox="0 0 84 84">`;
  if (!cell) {
    return `${open}<text x="42" y="54" text-anchor="middle" font-size="34" font-weight="700" fill="#e0573a">?</text></svg>`;
  }
  const color = MATRIX_INK;
  if (cell.kind === "arrows") {
    const hand = (pos, len, width, head, ink = color) => {
      const a = (pos * Math.PI) / 4;
      const x = 42 + len * Math.sin(a);
      const y = 42 - len * Math.cos(a);
      const hx = (d, s) => x - head * Math.sin(a + s * 0.5) * d;
      const hy = (d, s) => y + head * Math.cos(a + s * 0.5) * d;
      return `<line x1="42" y1="42" x2="${x}" y2="${y}" stroke="${ink}" stroke-width="${width}" stroke-linecap="round"/>
        <path d="M${x} ${y}L${hx(1, 1)} ${hy(1, 1)}L${hx(1, -1)} ${hy(1, -1)}Z" fill="${ink}"/>`;
    };
    return `${open}<circle cx="42" cy="42" r="32" fill="none" stroke="#e3dccf" stroke-width="1.5"/>
      ${cell.pos.map((p, i) => (i === 0 ? hand(p, 28, 3.5, 10) : hand(p, 17, 3, 8, "#e0573a"))).join("")}
      <circle cx="42" cy="42" r="3.5" fill="${color}"/></svg>`;
  }
  if (cell.kind === "dots") {
    const xy = (i) => [16 + FRAME_SPOTS[i][0] * 26, 16 + FRAME_SPOTS[i][1] * 26];
    const guides = FRAME_SPOTS.map((_, i) => { const [x, y] = xy(i); return `<circle cx="${x}" cy="${y}" r="3" fill="#e3dccf"/>`; }).join("");
    const dots = cell.pos.map((p, i) => {
      const [x, y] = xy(p);
      return `<circle cx="${x}" cy="${y}" r="9" fill="${i === 0 ? color : "#fff"}" stroke="${color}" stroke-width="2.5"/>`;
    }).join("");
    return `${open}<rect x="6" y="6" width="72" height="72" rx="6" fill="none" stroke="#e3dccf" stroke-width="1.5"/>${guides}${dots}</svg>`;
  }
  if (cell.kind === "lines") {
    const segs = LINE_SEGS.map(([x1, y1, x2, y2], i) => (cell.mask & (1 << i)
      ? `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="4" stroke-linecap="round"/>`
      : "")).join("");
    return `${open}<rect x="14" y="14" width="56" height="56" fill="none" stroke="#ece5d9" stroke-width="1.5" stroke-dasharray="3 3"/>${segs}</svg>`;
  }

  matrixPatternId += 1;
  const pid = `mstripe${matrixPatternId}`;
  const fill = cell.fill === 2 ? color : cell.fill === 1 ? `url(#${pid})` : "none";
  let r;
  let spots;
  if (cell.count <= 3) {
    r = cell.count === 1 ? 17 : cell.count === 2 ? 14 : 11.5;
    spots = cell.count === 1
      ? [[42, 42]]
      : cell.count === 2
        ? [[25, 42], [59, 42]]
        : [[42, 25], [24, 57], [60, 57]];
  } else {
    r = 7.5;
    const order = [[0, 0], [2, 2], [2, 0], [0, 2], [1, 1], [1, 0], [1, 2], [0, 1], [2, 1]];
    spots = order.slice(0, cell.count).map(([cx, cy]) => [18 + cx * 24, 18 + cy * 24]);
  }
  const shapeAt = ([x, y]) => {
    const attrs = `fill="${fill}" stroke="${color}" stroke-width="2"`;
    if (cell.shape === "circle") return `<circle cx="${x}" cy="${y}" r="${r}" ${attrs}/>`;
    if (cell.shape === "square") return `<rect x="${x - r * 0.88}" y="${y - r * 0.88}" width="${r * 1.76}" height="${r * 1.76}" ${attrs}/>`;
    if (cell.shape === "triangle") return `<path d="M${x} ${y - r}L${x + r * 1.05} ${y + r * 0.8}H${x - r * 1.05}Z" ${attrs}/>`;
    if (cell.shape === "diamond") return `<path d="M${x} ${y - r * 1.1}L${x + r} ${y}L${x} ${y + r * 1.1}L${x - r} ${y}Z" ${attrs}/>`;
    const hex = Array.from({ length: 6 }, (_, i) => {
      const a = (Math.PI / 3) * i;
      return `${x + r * Math.cos(a)},${y + r * Math.sin(a)}`;
    }).join(" ");
    return `<polygon points="${hex}" ${attrs}/>`;
  };
  return `${open}
      <defs>
        <pattern id="${pid}" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="5" stroke="${color}" stroke-width="2"/>
        </pattern>
      </defs>
      ${spots.map(shapeAt).join("")}
    </svg>`;
}

function renderMatrixGrid(question) {
  return `
    <div class="matrix-grid" dir="ltr">
      ${question.grid.flat().map((cell) => `<div class="matrix-slot ${cell ? "" : "matrix-ask"}">${renderMatrixCell(cell)}</div>`).join("")}
    </div>`;
}

// ---------------------------------------------------------------- number board
// A shuffled board holding every number of a range except one.

function buildGridQuestion(rand, level) {
  const hard = level === "hard";
  const size = hard ? 17 : 10;
  const lo = 1;
  const hi = lo + size - 1;
  const missing = lo + Math.floor(rand() * size);
  const numbers = [];
  for (let v = lo; v <= hi; v += 1) if (v !== missing) numbers.push(v);
  numbers.sort(() => rand() - 0.5);

  const optionCount = hard ? 5 : 4;
  const swap = Number(String(missing).split("").reverse().join(""));
  const near = [missing + 1, missing - 1, missing + 10, missing - 10, swap, missing + 2, missing - 2]
    .filter((v) => v >= lo && v <= hi && v !== missing);
  const others = numbers.slice().sort(() => rand() - 0.5);
  const wrong = [...new Set(near.sort(() => rand() - 0.5).slice(0, 2).concat(others))].slice(0, optionCount - 1);
  const choices = wrong.concat(missing).sort((x, y) => x - y).map(String);

  return {
    level,
    lo,
    hi,
    numbers,
    cols: hard ? 4 : 3,
    choices,
    answer: String(missing),
    key: `grid:${lo}:${numbers.join(",")}`,
    explain: `כל המספרים מ־${lo} עד ${hi} מופיעים בלוח — חוץ מ־${missing}.`,
  };
}

function renderNumberGrid(question, reveal = false) {
  const cells = question.numbers.map((v) => `<div class="number-slot">${v}</div>`);
  if (reveal) cells.push(`<div class="number-slot number-ask">${question.answer}</div>`);
  return `
    <p class="number-range">בלוח מופיעים המספרים מ־${question.lo} עד ${question.hi}, חוץ ממספר אחד.</p>
    <div class="number-grid" dir="ltr" style="grid-template-columns: repeat(${question.cols}, 1fr)">
      ${cells.join("")}
    </div>`;
}

// ---------------------------------------------------------------- flow diagrams
// Exam style: strings flow through shapes along a main horizontal line and vertical lines
// that cross it, sharing shapes. Intermediate strings are hidden, so each shape's action
// is deduced by combining paths. A solver keeps only diagrams with exactly one solution.

const FLOW_OPS = {
  reverse: { f: (s) => s.split("").reverse().join(""), text: "הופך את סדר האותיות" },
  dropFirst: { f: (s) => (s.length > 1 ? s.slice(1) : null), text: "מוריד את האות הראשונה" },
  dropLast: { f: (s) => (s.length > 1 ? s.slice(0, -1) : null), text: "מוריד את האות האחרונה" },
  dupFirst: { f: (s) => (s.length < 6 ? s[0] + s : null), text: "מכפיל את האות הראשונה" },
  dupLast: { f: (s) => (s.length < 6 ? s + s.slice(-1) : null), text: "מכפיל את האות האחרונה" },
  rotL: { f: (s) => s.slice(1) + s[0], text: "מעביר את האות הראשונה לסוף" },
  rotR: { f: (s) => s.slice(-1) + s.slice(0, -1), text: "מעביר את האות האחרונה להתחלה" },
  swapEnds: { f: (s) => s.slice(-1) + s.slice(1, -1) + s[0], text: "מחליף בין האות הראשונה לאחרונה" },
};
const FLOW_ALL_OPS = Object.keys(FLOW_OPS);
const FLOW_EASY_OPS = ["reverse", "dropFirst", "dropLast", "dupFirst", "dupLast"];
const FLOW_HARD_OPS = ["reverse", "dropFirst", "dropLast", "dupFirst", "dupLast", "rotL", "swapEnds"];
const FLOW_EASY_SHAPES = ["circle", "square", "triangle", "diamond"];
const FLOW_HARD_SHAPES = ["circle", "square", "triangle", "diamond", "star", "plus", "ring"];
const FLOW_SHAPE_NAMES = {
  circle: "עיגול", square: "ריבוע", triangle: "משולש", diamond: "מעוין", star: "כוכב", plus: "פלוס", ring: "טבעת",
};
const FLOW_LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const FLOW_NONE = "אף תשובה לא נכונה";

function flowWord(rand, len) {
  return FLOW_LETTERS.split("").sort(() => rand() - 0.5).slice(0, len).join("");
}

function runFlow(opOf, seq, word) {
  let s = word;
  for (const shape of seq) {
    s = FLOW_OPS[opOf[shape]].f(s);
    if (s === null) return null;
  }
  return s;
}

// Like runFlow, but null when any step leaves the string unchanged.
function runFlowStrict(opOf, seq, word) {
  let s = word;
  for (const shape of seq) {
    const next = FLOW_OPS[opOf[shape]].f(s);
    if (next === null || next === s) return null;
    s = next;
  }
  return s;
}

// Every path of the diagram as { input, seq, output }.
function flowPaths(d) {
  const paths = [{ input: d.main.input, seq: d.main.shapes, output: d.main.output }];
  d.verticals.forEach((v) => {
    const seq = v.input === null ? d.main.shapes.slice(0, v.col + 1).concat(v.lower) : [d.main.shapes[v.col], v.lower];
    paths.push({ input: v.input === null ? d.main.input : v.input, seq, output: v.output });
  });
  return paths;
}

function countFlowSolutions(paths, shapes) {
  let found = 0;
  const opOf = {};
  const ready = shapes.map((_, i) => paths.filter((p) => p.seq.every((s) => shapes.indexOf(s) <= i) && p.seq.some((s) => shapes.indexOf(s) === i)));
  const walk = (i) => {
    if (found > 1) return;
    if (i === shapes.length) { found += 1; return; }
    for (const id of FLOW_ALL_OPS) {
      opOf[shapes[i]] = id;
      if (ready[i].every((p) => runFlow(opOf, p.seq, p.input) === p.output)) walk(i + 1);
    }
  };
  walk(0);
  return found;
}

function buildFlowDiagram(rand, level) {
  const hard = level === "hard";
  const shuffle = (list) => list.slice().sort(() => rand() - 0.5);
  const cols = hard ? 3 + Math.floor(rand() * 2) : 2 + Math.floor(rand() * 2);
  const shapePool = shuffle(hard ? FLOW_HARD_SHAPES : FLOW_EASY_SHAPES);
  const mainShapes = shapePool.slice(0, cols);
  let spare = shapePool.slice(cols);

  const verticalCount = hard ? 2 : 1;
  const colChoices = shuffle([...Array(cols).keys()]).slice(0, verticalCount).sort((a, b) => a - b);
  if (hard && colChoices[1] - colChoices[0] < 1) return null;
  const branchAt = rand() < 0.4 ? Math.floor(rand() * verticalCount) : -1;
  const verticals = colChoices.map((col, i) => {
    let lower;
    if (spare.length && rand() < 0.75) { lower = spare[0]; spare = spare.slice(1); } else lower = mainShapes[Math.floor(rand() * cols)];
    if (lower === mainShapes[col]) return null;
    return { col, lower, input: i === branchAt ? null : flowWord(rand, 2 + Math.floor(rand() * 2)) };
  });
  if (verticals.includes(null)) return null;

  const shapes = [...new Set(mainShapes.concat(verticals.map((v) => v.lower)))];
  const ops = shuffle(hard ? FLOW_HARD_OPS : FLOW_EASY_OPS);
  if (shapes.length > ops.length) return null;
  const opOf = {};
  shapes.forEach((s, i) => { opOf[s] = ops[i]; });

  const d = { main: { input: flowWord(rand, hard ? 3 + Math.floor(rand() * 2) : 2 + Math.floor(rand() * 2)), shapes: mainShapes }, verticals };
  d.main.output = runFlowStrict(opOf, mainShapes, d.main.input);
  if (!d.main.output) return null;
  for (const v of verticals) {
    const p = flowPaths({ ...d, verticals: [v] })[1];
    v.output = runFlowStrict(opOf, p.seq, p.input);
    if (!v.output || v.output === p.input) return null;
  }
  const paths = flowPaths(d);
  if (paths.some((p) => p.output === p.input)) return null;
  if (countFlowSolutions(paths, shapes) !== 1) return null;
  return { diagram: d, shapes, opOf };
}

function flowSeqChoice(seq) {
  return `seq:${seq.join(",")}`;
}

function buildDiagramQuestions(rand, level) {
  const built = buildFlowDiagram(rand, level);
  if (!built) return null;
  const hard = level === "hard";
  const { diagram, shapes, opOf } = built;
  const pick = (list) => list[Math.floor(rand() * list.length)];
  const shuffle = (list) => list.slice().sort(() => rand() - 0.5);
  const dkey = JSON.stringify(diagram);
  const legend = (seq) => [...new Set(seq)].map((s) => `${FLOW_SHAPE_NAMES[s]} ${FLOW_OPS[opOf[s]].text}`).join("; ");
  const trail = (seq, word) => {
    const out = [word];
    seq.forEach((s) => out.push(FLOW_OPS[opOf[s]].f(out[out.length - 1])));
    return out.join(" ← ");
  };
  const twoShapes = () => {
    const a = pick(shapes);
    const b = pick(shapes.filter((s) => s !== a));
    return [a, b];
  };
  const questions = [];

  // 1+2. forward: word → shapes → ?
  [[pick(shapes)], hard ? twoShapes().concat(rand() < 0.4 ? [pick(shapes)] : []) : twoShapes()].forEach((seq, qi) => {
    for (let attempt = 0; attempt < 20; attempt += 1) {
      const word = flowWord(rand, 2 + Math.floor(rand() * 2));
      const answer = runFlowStrict(opOf, seq, word);
      if (!answer || answer === word) continue;
      const wrong = new Set();
      const add = (v) => { if (v && v !== answer) wrong.add(v); };
      add(runFlow(opOf, seq.slice().reverse(), word));
      seq.forEach((_, i) => FLOW_ALL_OPS.forEach((id) => {
        const tmp = { ...opOf, __x: id };
        const alt = seq.slice(); alt[i] = "__x";
        add(runFlow(tmp, alt, word));
      }));
      add(word);
      const extras = shuffle([...wrong]).slice(0, 3);
      if (extras.length < 3) continue;
      questions.push({
        level,
        diagram,
        prompt: [{ text: word }, ...seq.map((token) => ({ token })), { text: "?" }],
        choices: shuffle(extras.concat(answer)),
        answer,
        key: `diagram:${dkey}:f${qi}`,
        explain: `לפי התרשים: ${legend(seq)}. ולכן: ${trail(seq, word)}.`,
      });
      break;
    }
  });

  // 3. backward: ? → shapes → output
  for (let attempt = 0; attempt < 30; attempt += 1) {
    const seq = rand() < 0.5 ? [pick(shapes)] : twoShapes();
    const input = flowWord(rand, 2 + Math.floor(rand() * 2));
    const output = runFlowStrict(opOf, seq, input);
    if (!output || output === input) continue;
    const variants = new Set();
    const rev = input.split("").reverse().join("");
    [rev, output, input.slice(1), input.slice(0, -1), input + input.slice(-1), input[0] + input,
      input.slice(1) + input[0], output.split("").reverse().join("")]
      .forEach((v) => { if (v && v !== input && runFlow(opOf, seq, v) !== output) variants.add(v); });
    const hide = rand() < 0.25;
    const wrong = shuffle([...variants]).slice(0, hide ? 3 : 2);
    if (wrong.length < (hide ? 3 : 2)) continue;
    const listed = hide ? wrong : wrong.concat(input);
    questions.push({
      level,
      diagram,
      prompt: [{ text: "?" }, ...seq.map((token) => ({ token })), { text: output }],
      choices: shuffle(listed).concat(FLOW_NONE),
      answer: hide ? FLOW_NONE : input,
      key: `diagram:${dkey}:b`,
      explain: `לפי התרשים: ${legend(seq)}. ${trail(seq, input)}${hide ? ` — אבל המחרוזת ${input} בכלל לא מופיעה באפשרויות` : ""}.`,
    });
    break;
  }

  // 4. which shapes: word → ? → result
  for (let attempt = 0; attempt < 30; attempt += 1) {
    const seq = rand() < 0.4 ? [pick(shapes)] : twoShapes();
    const word = flowWord(rand, 2);
    const result = runFlowStrict(opOf, seq, word);
    if (!result || result === word) continue;
    const cands = new Map();
    const consider = (s) => { if (runFlow(opOf, s, word) !== result) cands.set(flowSeqChoice(s), s); };
    shapes.forEach((a) => { consider([a]); shapes.forEach((b) => { if (a !== b) consider([a, b]); }); });
    cands.delete(flowSeqChoice(seq));
    const hide = rand() < 0.25;
    const wrong = shuffle([...cands.keys()]).slice(0, hide ? 3 : 2);
    if (wrong.length < (hide ? 3 : 2)) continue;
    const listed = hide ? wrong : wrong.concat(flowSeqChoice(seq));
    const names = seq.map((s) => FLOW_SHAPE_NAMES[s]).join(" ואז ");
    questions.push({
      level,
      diagram,
      prompt: [{ text: word }, { text: "?" }, { text: result }],
      choices: shuffle(listed).concat(FLOW_NONE),
      answer: hide ? FLOW_NONE : flowSeqChoice(seq),
      key: `diagram:${dkey}:s`,
      explain: `לפי התרשים: ${legend(seq)}. ${trail(seq, word)} — כלומר ${names}${hide ? ", שלא מופיע באפשרויות" : ""}.`,
    });
    break;
  }

  return questions.length === 4 ? questions : null;
}

// ---------------------------------------------------------------- banks

(function buildExtraBanks() {
  const rand = makeSeededRandom(20261218);
  const target = 70;
  QUESTIONS.diagram = [];
  ["easy", "hard"].forEach((level) => {
    const keys = new Set();
    for (let i = 0; i < 4000 && QUESTIONS.diagram.filter((q) => q.level === level).length < target; i += 1) {
      const group = buildDiagramQuestions(rand, level);
      if (group && !keys.has(group[0].key)) { keys.add(group[0].key); QUESTIONS.diagram.push(...group); }
    }
    for (let i = 0; i < 4000 && QUESTIONS.cubes.filter((q) => q.level === level).length < target; i += 1) {
      const q = buildCubeQuestion(rand, level);
      if (q && !keys.has(q.key)) { keys.add(q.key); QUESTIONS.cubes.push(q); }
    }
    MATRIX_KINDS.forEach((kind) => {
      let made = 0;
      for (let i = 0; i < 4000 && made < target / MATRIX_KINDS.length; i += 1) {
        const q = buildMatrixQuestion(rand, level, kind);
        if (q && !keys.has(q.key)) { keys.add(q.key); q.kind = kind; QUESTIONS.matrix.push(q); made += 1; }
      }
    });
    for (let i = 0; i < 6000 && QUESTIONS.grid.filter((q) => q.level === level).length < target; i += 1) {
      const q = buildGridQuestion(rand, level);
      if (q && !keys.has(q.key)) { keys.add(q.key); QUESTIONS.grid.push(q); }
    }
  });
}());

// ---------------------------------------------------------------- speed sheets

(function buildSpeedSheets() {
  const rand = makeSeededRandom(20261219);
  const DIGITS = "0123456789";
  const LETTERS = "אבגדהוזחטיכלמנסעפצקרשת";
  const SIMILAR = [["א", "ע"], ["ה", "ח"], ["כ", "ק"], ["ת", "ט"], ["ו", "י"], ["ס", "ש"], ["ב", "כ"], ["ג", "ז"]];
  const FIRST = ["אביגדור", "עמירם", "אודרי", "חנה", "יולאנה", "יונתן", "דניאלה", "שוקי", "ניצה", "זהבה", "מיכאל", "מאירה", "שלומי", "אריאלה", "יוסף", "חביבה", "דינה", "שמעיה", "מרים", "קלמן", "שנורא", "רחל", "דוד", "נועה", "יעל", "אורן", "תמר", "ליאור", "הדר", "עידו", "מאיה", "רונית", "אבי", "שרה", "משה", "לאה", "יצחק", "רבקה", "אסתר", "דניאל", "מיכל", "עדי", "גיא", "שירה", "אלון", "קרן", "בועז", "הילה", "נתן", "אילן"];
  const LAST = ["המאירי", "פריל", "קלמנסביץ", "איסטרובסקי", "וילברמן", "סנדרסון", "מקינטוש", "חוננברג", "אמסלם", "אבן-פרי", "מיכאלי", "מודלאי", "גולדברג", "מרגולי", "סטוסבסקי", "אוקונוביץ", "שיפמן", "סידסקי", "גרסיה", "ברונברגר", "חתאלי", "פרלסון", "שמעוני", "מנדלברג", "דונברג", "כהן", "לוי", "מזרחי", "פרץ", "ביטון", "אברהם", "דהן", "אוחיון", "חדד", "עמר", "ברק", "שפירא", "גולן", "נחום", "אלבז"];

  function pick(list) {
    return list[Math.floor(rand() * list.length)];
  }

  function changeAt(text, index, alphabet) {
    const chars = [...text];
    const current = chars[index];
    let next = alphabet[Math.floor(rand() * alphabet.length)];
    for (let guard = 0; next === current && guard < 6; guard += 1) {
      next = alphabet[Math.floor(rand() * alphabet.length)];
    }
    if (next === current) {
      const at = alphabet.indexOf(current);
      next = alphabet[(at + 1) % alphabet.length];
    }
    if (index === 0 && alphabet === DIGITS && next === "0") next = "1";
    chars[index] = next;
    return chars.join("");
  }

  function numberOf(len) {
    let out = String(1 + Math.floor(rand() * 9));
    while (out.length < len) out += String(Math.floor(rand() * 10));
    return out;
  }

  function differNumber(value, hard) {
    const span = hard ? [2, value.length - 3] : [0, value.length - 1];
    const index = span[0] + Math.floor(rand() * (span[1] - span[0] + 1));
    return changeAt(value, index, DIGITS);
  }

  function differName(full, hard) {
    const parts = full.split(" ");
    const which = Math.floor(rand() * parts.length);
    const word = parts[which];
    const chars = [...word];
    let next = null;
    if (hard) {
      const hits = chars.map((char, index) => (SIMILAR.some((pair) => pair.includes(char)) ? index : -1)).filter((index) => index >= 0);
      if (hits.length && rand() < 0.7) {
        const index = hits[Math.floor(rand() * hits.length)];
        const pair = SIMILAR.find((item) => item.includes(chars[index]));
        chars[index] = pair[0] === chars[index] ? pair[1] : pair[0];
        next = chars.join("");
      } else if (rand() < 0.5 && /[וי]/.test(word)) {
        const idxs = chars.map((char, index) => (char === "ו" || char === "י" ? index : -1)).filter((index) => index >= 0);
        chars.splice(idxs[Math.floor(rand() * idxs.length)], 1);
        next = chars.join("");
      } else {
        const index = Math.floor(rand() * (chars.length + 1));
        chars.splice(index, 0, rand() < 0.5 ? "ו" : "י");
        next = chars.join("");
      }
    } else {
      next = changeAt(word, Math.floor(rand() * word.length), LETTERS);
    }
    if (!next || next === word) return full;
    parts[which] = next;
    return parts.join(" ");
  }

  function pushPair(sectionId, level, left, right, same, explain) {
    const key = `${sectionId}:${level}:${left}|${right}`;
    if (QUESTIONS[sectionId].some((question) => question.key === key)) return false;
    QUESTIONS[sectionId].push({
      level,
      left,
      right,
      answer: same ? "זהה" : "שונה",
      explain,
      key,
    });
    return true;
  }

  ["easy", "hard"].forEach((level) => {
    const hard = level === "hard";
    for (let i = 0; i < 80; i += 1) {
      const len = hard ? 10 + (i % 3) : 8 + (i % 2);
      const left = numberOf(len);
      const same = i % 2 === 0;
      const right = same ? left : differNumber(left, hard);
      if (right === left && !same) continue;
      pushPair(
        "speed-numbers",
        level,
        left,
        right,
        same,
        same ? "כל הספרות זהות לכל האורך." : "יש כאן הבדל בספרה אחת.",
      );
    }
    const seenNames = new Set();
    for (let i = 0; i < 400 && QUESTIONS["speed-names"].filter((question) => question.level === level).length < 80; i += 1) {
      const left = `${pick(FIRST)} ${pick(LAST)}`;
      const same = i % 2 === 0;
      const right = same ? left : differName(left, hard);
      if (right === left && !same) continue;
      const finger = `${left}|${right}`;
      if (seenNames.has(finger)) continue;
      seenNames.add(finger);
      pushPair(
        "speed-names",
        level,
        left,
        right,
        same,
        same ? "השמות זהים לגמרי." : "יש כאן הבדל באות אחת.",
      );
    }
  });
}());

// ---------------------------------------------------------------- instruction tables

(function buildInstructionBank() {
  const rand = makeSeededRandom(20261220);
  const ORD = ["", "הראשונה", "השנייה", "השלישית", "הרביעית", "החמישית", "השישית", "השביעית"];
  const ROWS = ["א", "ב", "ג", "ד", "ה"];
  const EASY = ["שמש", "כלב", "בית", "ילד", "ספר", "דלת", "פרח", "חצר", "עיר", "חתול", "מחשב", "חלון", "מורה", "כיתה", "כדור", "ציור", "משחק", "שולחן", "מחברת", "עיפרון", "תלמיד", "מוזיקה", "חשבון", "ספרייה", "מגרש", "חללית", "מצלמה", "אופניים"];
  const HARD = ["טכנופוביה", "אנדרלמוסיה", "זנגביל", "אינדיבידואל", "קריסטלוגרפיה", "אוניברסיטה", "פסיכולוגיה", "אסטרונומיה", "גיאוגרפיה", "מתמטיקה", "אנציקלופדיה", "טמפרטורה", "ארכיטקטורה", "דמוקרטיה", "פילוסופיה", "אלקטרוניקה", "קונסטרוקציה", "ביבליוגרפיה", "כוריאוגרפיה", "סטטיסטיקה", "אנתרופולוגיה", "פיזיולוגיה", "קרטוגרפיה", "מטאורולוגיה"];

  function pick(list) {
    return list[Math.floor(rand() * list.length)];
  }
  function place(column) {
    if (column.rel) {
      const of = column.of;
      const ofText = of === 1 ? "הימנית ביותר" : `${ORD[of]} מימין`;
      return `במשבצת שמשמאל למשבצת ${ofText}`;
    }
    if (column.n === 1) return "במשבצת הימנית ביותר";
    return `במשבצת ${ORD[column.n]} מימין`;
  }
  function actualCol(column) {
    return column.n;
  }

  function make(level) {
    const hard = level === "hard";
    const pool = hard ? HARD : EASY;
    const words = [];
    const used = new Set();
    let guard = 0;
    while (words.length < 5 && guard < 40) {
      guard += 1;
      const word = pick(pool);
      if (used.has(word)) continue;
      used.add(word);
      words.push(word);
    }
    if (words.length < 5) return null;
    const len = words.map((word) => [...word].length);
    const cols = hard ? 7 : 5;
    const spots = [1, 2, 3, 4, 5];
    const a = pick(spots);
    let b = pick(spots.filter((n) => n !== a));
    let c = pick(spots);
    let d = pick(spots.filter((n) => n !== c));
    if (a === c && b === d) d = spots.find((n) => n !== c && n !== d) || d;
    const left = len[b - 1] - len[a - 1];
    const right = len[d - 1] - len[c - 1];
    const yes = left === right;

    function column(preferRelative) {
      if (preferRelative) {
        const of = 1 + Math.floor(rand() * (cols - 1));
        return { rel: true, of, n: of + 1 };
      }
      return { rel: false, n: 1 + Math.floor(rand() * cols) };
    }
    let truePlace = column(hard && rand() < 0.5);
    let falsePlace = column(hard);
    let spins = 0;
    while (actualCol(truePlace) === actualCol(falsePlace) && spins < 8) {
      falsePlace = column(hard);
      spins += 1;
    }
    if (hard && !truePlace.rel && !falsePlace.rel) falsePlace = column(true);
    if (actualCol(truePlace) === actualCol(falsePlace)) return null;

    const trueWord = rand() < 0.5 ? "בן" : "בר";
    const falseWord = trueWord === "בן" ? "בר" : "בן";
    const targetWord = yes ? trueWord : falseWord;
    const targetCol = (yes ? actualCol(truePlace) : actualCol(falsePlace)) - 1;
    const answerRow = Math.floor(rand() * 5);
    const grid = Array.from({ length: 5 }, () => Array(cols).fill(""));
    grid[answerRow][targetCol] = targetWord;

    for (let row = 0; row < 5; row += 1) {
      if (row === answerRow) continue;
      let col = Math.floor(rand() * cols);
      for (let i = 0; col === targetCol && i < 6; i += 1) col = Math.floor(rand() * cols);
      if (col !== targetCol) grid[row][col] = targetWord;
    }
    let others = 0;
    for (let tries = 0; tries < 12 && others < 3; tries += 1) {
      const row = Math.floor(rand() * 5);
      const col = Math.floor(rand() * cols);
      if (grid[row][col]) continue;
      grid[row][col] = falseWord === targetWord ? trueWord : falseWord;
      others += 1;
    }
    const hits = [];
    grid.forEach((row, index) => { if (row[targetCol] === targetWord) hits.push(index); });
    if (hits.length !== 1 || hits[0] !== answerRow) return null;
    const flat = grid.flat();
    if (flat.filter((cell) => cell === "בן").length < 2) return null;
    if (flat.filter((cell) => cell === "בר").length < 2) return null;

    const prompt = `אם בהחסרת מספר האותיות במילה ${ORD[a]} מימין ממספר האותיות במילה ${ORD[b]} מימין תתקבל תוצאה ששווה להחסרת מספר האותיות במילה ${ORD[c]} מימין ממספר האותיות במילה ${ORD[d]} מימין, יש לבחור באפשרות שבה המילה «${trueWord}» מופיעה ${place(truePlace)}. אם לא, יש לבחור באפשרות שבה המילה «${falseWord}» מופיעה ${place(falsePlace)}.`;
    const listed = words.map((word, index) => `${word} (${len[index]})`).join(" · ");
    const explain = `מימין לשמאל: ${listed}. ${len[b - 1]} פחות ${len[a - 1]} = ${left}, ו־${len[d - 1]} פחות ${len[c - 1]} = ${right}. ${yes ? "ההפרשים שווים" : "ההפרשים לא שווים"}, אז מחפשים «${targetWord}» במשבצת ${targetCol + 1} מימין. היא בשורה ${ROWS[answerRow]}.`;
    const key = `instructions:${level}:${words.join(",")}:${prompt}:${JSON.stringify(grid)}`;
    return {
      level,
      words,
      grid,
      prompt,
      choices: ROWS.slice(),
      answer: ROWS[answerRow],
      explain,
      equal: yes,
      key,
    };
  }

  ["easy", "hard"].forEach((level) => {
    const seen = new Set();
    let yes = 0;
    let no = 0;
    for (let i = 0; i < 800 && QUESTIONS.instructions.filter((question) => question.level === level).length < 28; i += 1) {
      const question = make(level);
      if (!question || seen.has(question.key)) continue;
      const equal = question.equal;
      if (equal && yes > no + 4) continue;
      if (!equal && no > yes + 4) continue;
      seen.add(question.key);
      if (equal) yes += 1;
      else no += 1;
      QUESTIONS.instructions.push(question);
    }
  });
}());
