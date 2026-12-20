// Generated sections: cube nets (mental folding), shape matrices and number grids.
// Both banks are deterministic, and every answer is computed, never hand-written.

SECTIONS.push(
  {
    id: "cubes",
    title: "פריסות קובייה",
    blurb: "מקפלים את הפריסה בראש ומגלים איזו קובייה אפשר לקבל.",
    instruction: "דמייני שאת מקפלת את הפריסה לקובייה כשהציורים פונים החוצה. בכל אפשרות רואים שלוש פאות, אבל רק אחת באמת אפשרית. שימי לב לפאות נגדיות, לסדר סביב הפינה ולכיוון הסימנים.",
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
    instruction: "כל המספרים בטווח שכתוב למעלה נמצאים בלוח בערבוביה, חוץ מאחד. נסי לתפוס אותו כמה שיותר מהר.",
    seconds: 140,
  },
);
EXAM_SECONDS.cubes = 260;
EXAM_SECONDS.matrix = 260;
EXAM_SECONDS.grid = 220;
QUESTIONS.cubes = [];
QUESTIONS.matrix = [];
QUESTIONS.grid = [];

// Speed and accuracy: one pair of long numbers at a time, two minutes for the whole round.
SECTIONS.push(
  {
    id: "speed-numbers",
    title: "זריזות ודיוק במספרים",
    blurb: "שני מספרים ארוכים זה מול זה. זהים לגמרי, או שיש הבדל?",
    instruction: "השווי בין שני המספרים, ספרה אחרי ספרה. גם הבדל של ספרה אחת הופך אותם לשונים. יש לך שתי דקות לכל הסבב.",
    examInstruction: "השווי בין שני המספרים, ספרה אחרי ספרה. גם הבדל של ספרה אחת הופך אותם לשונים.",
    seconds: 120,
    fixedTime: true,
    session: {
      easy: { examples: 2, test: 12 },
      hard: { examples: 2, test: 15 },
      exam: { examples: 0, test: 20 },
    },
  },
);
EXAM_SECONDS["speed-numbers"] = 160;
QUESTIONS["speed-numbers"] = [];

// Exam-style instruction items: two letter-count differences, then a cell in a table.
SECTIONS.push({
  id: "instructions",
  title: "הבנת הוראות",
  blurb: "שורת מילים, שני חישובים קצרים, ומוצאים את התא הנכון בטבלה.",
  instruction: "חשבי את שני ההפרשים לפי ההוראה, ובחרי את השורה של התא המתאים בטבלה.",
  seconds: 480,
  levelTitles: { easy: "מילים קצרות", hard: "מילים ארוכות" },
  levelNotes: { easy: "טבלה של 5 טורים", hard: "טבלה של 7 טורים" },
  session: {
    easy: { examples: 2, test: 6 },
    hard: { examples: 2, test: 6 },
    exam: { examples: 0, test: 20 },
  },
});
EXAM_SECONDS.instructions = 1400;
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
    explain: `כל המספרים מ־${lo} עד ${hi} מופיעים בלוח, חוץ מ־${missing}.`,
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
      explain: `לפי התרשים: ${legend(seq)}. ${trail(seq, input)}${hide ? `, אבל המחרוזת ${input} בכלל לא מופיעה באפשרויות` : ""}.`,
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
      explain: `לפי התרשים: ${legend(seq)}. ${trail(seq, word)}, כלומר ${names}${hide ? ", שלא מופיע באפשרויות" : ""}.`,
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

// ---------------------------------------------------------------- speed and accuracy

(function buildSpeedPairs() {
  const rand = makeSeededRandom(20261219);
  const DIGITS = "0123456789";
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

    // Opposite differences (2 and -2) would read as equal, so such a question is dropped.
    if (left !== 0 && left === -right) return null;

    const prompt = `אם ההפרש בין מספר האותיות של המילה ${ORD[b]} מימין לבין המילה ${ORD[a]} מימין שווה להפרש בין המילה ${ORD[d]} מימין לבין המילה ${ORD[c]} מימין, בחרי באפשרות שבה המילה «${trueWord}» מופיעה ${place(truePlace)}. אחרת, בחרי באפשרות שבה «${falseWord}» מופיעה ${place(falsePlace)}.`;
    const listed = words.map((word, index) => `${word} (${len[index]})`).join(" · ");
    const explain = `מימין לשמאל: ${listed}. ${len[b - 1]} פחות ${len[a - 1]} = ${left}, ו־${len[d - 1]} פחות ${len[c - 1]} = ${right}. ${yes ? "ההפרשים שווים" : "ההפרשים לא שווים"}, אז מחפשים את «${targetWord}» במשבצת ${targetCol + 1} מימין, והיא נמצאת בשורה ${ROWS[answerRow]}.`;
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

// ---------------------------------------------------------------- syntax

(function buildSyntaxBank() {
  const rand = makeSeededRandom(20261221);
  const ABC = "אבגדהוזחטיכלמנסעפצקרשת";
  const FINALS = { "ך": "כ", "ם": "מ", "ן": "נ", "ף": "פ", "ץ": "צ" };
  // Letters without a final form, so "contains" and "how many times" are never ambiguous.
  const PLAIN = "אבגדהוזחטילסעקרשת";
  const ORD = ["", "הראשונה", "השנייה", "השלישית", "הרביעית", "החמישית", "השישית", "השביעית"];
  const POOLS = [
    ["כלב", "חתול", "סוס", "פרה", "כבשה", "ארנב", "זאב", "דוב", "נמר", "אריה", "פיל", "גמל", "שועל", "תנין", "ינשוף", "דולפין", "קנגורו", "תוכי", "עכבר", "חמור", "תרנגול", "ברווז", "פרפר", "דבורה", "לטאה"],
    ["תפוח", "בננה", "אגס", "תות", "אבטיח", "לימון", "ענבים", "שזיף", "אפרסק", "מנגו", "רימון", "תמר", "תאנה", "קיווי", "אננס", "מלון", "דובדבן", "אשכולית", "משמש", "פומלה"],
    ["ירושלים", "חיפה", "נתניה", "אשקלון", "טבריה", "אילת", "אשדוד", "רחובות", "חולון", "צפת", "עכו", "נצרת", "הרצליה", "רעננה", "דימונה", "עפולה", "כרמיאל", "מודיעין", "נהריה", "ערד", "יבנה", "לוד", "רמלה"],
    ["שולחן", "כיסא", "ארון", "מדף", "מיטה", "ספה", "מנורה", "שטיח", "וילון", "מקרר", "תנור", "כרית", "שמיכה", "מראה", "מגירה", "כוס", "צלחת", "סיר", "מזלג", "סכין"],
    ["מחברת", "עיפרון", "מחק", "סרגל", "תיק", "מחדד", "טוש", "לוח", "מורה", "כיתה", "הפסקה", "מבחן", "שיעור", "צלצול", "תלמיד", "ספרייה", "מחוגה", "קלמר"],
    ["רופא", "טבח", "נגר", "שוטר", "טייס", "צייר", "זמר", "נהג", "אחות", "חשמלאי", "מהנדס", "שחקן", "סופר", "צלם", "דייג", "גנן", "אופה", "ספרן", "רוקח", "כבאי"],
    ["שמש", "ירח", "כוכב", "ענן", "גשם", "רוח", "שלג", "ברק", "רעם", "קשת", "נהר", "עמק", "מדבר", "יער", "אגם", "מערה", "סלע", "חול", "גבעה", "מפל"],
    ["אדום", "כחול", "ירוק", "צהוב", "סגול", "כתום", "לבן", "שחור", "ורוד", "אפור", "חום", "תכלת", "זהב", "כסף", "בורדו", "טורקיז"],
    ["לחם", "חלב", "גבינה", "ביצה", "יוגורט", "אורז", "פסטה", "מרק", "סלט", "עוגה", "עוגייה", "שוקולד", "דבש", "חמאה", "קציצה", "פיתה", "חומוס", "טחינה", "פלאפל", "שניצל"],
    ["ראש", "רגל", "אוזן", "עין", "בטן", "כתף", "ברך", "מרפק", "אצבע", "לחי", "שפה", "צוואר", "סנטר", "מצח", "ציפורן", "קרסול", "גבה", "שורש"],
    ["אוטובוס", "רכבת", "מטוס", "אונייה", "אופניים", "מכונית", "משאית", "מונית", "קורקינט", "אופנוע", "סירה", "מסוק", "טרקטור", "רכבל", "צוללת", "קטנוע"],
    ["גיטרה", "פסנתר", "תוף", "חליל", "כינור", "חצוצרה", "נבל", "מפוחית", "עוגב", "סקסופון", "משולש", "קלרינט", "מנדולינה", "אקורדיון"],
  ];
  // Lists that keep their natural order.
  const RUNS = [
    ["תשרי", "חשוון", "כסלו", "טבת", "שבט", "אדר", "ניסן", "אייר", "סיוון", "תמוז", "אב", "אלול"],
    ["ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני", "יולי", "אוגוסט", "ספטמבר", "אוקטובר", "נובמבר", "דצמבר"],
    ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"],
  ];

  const pick = (list) => list[Math.floor(rand() * list.length)];
  const chars = (word) => [...word];
  const size = (word) => chars(word).length;
  const base = (ch) => FINALS[ch] || ch;
  function shuffle(list) {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rand() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
  function options(answer, candidates, fill) {
    const out = [String(answer)];
    for (const c of [...candidates, ...fill]) {
      if (out.length === 4) break;
      if (c === undefined || c === null || c === "") continue;
      if (!out.includes(String(c))) out.push(String(c));
    }
    return out.length === 4 ? shuffle(out) : null;
  }
  const letterOptions = (answer, candidates) => options(answer, candidates, shuffle([...ABC]));
  const numberOptions = (answer, candidates = [], max = Infinity) =>
    options(answer, [...candidates, answer + 1, answer - 1, answer + 2, answer - 2, answer + 3, answer - 3].filter((n) => n >= 0 && n <= max), []);
  const wordOptions = (answer, list, prefer = []) => options(answer, [...prefer, ...shuffle(list)], []);

  function makeList(level) {
    const n = level === "hard" ? 6 + Math.floor(rand() * 2) : 5 + Math.floor(rand() * 2);
    if (rand() < 0.2) {
      const run = pick(RUNS);
      const start = Math.floor(rand() * (run.length - n + 1));
      return run.slice(start, start + n);
    }
    return shuffle(pick(POOLS)).slice(0, n);
  }

  const dirWord = (side) => (side === "R" ? "מימין" : "משמאל");
  const letterAt = (word, p, side) => {
    const l = chars(word);
    return side === "R" ? l[p - 1] : l[l.length - p];
  };
  const letterRef = (p, side) => `האות ${ORD[p]} ${dirWord(side)}`;
  function letterSpec(word, level) {
    const p = 1 + Math.floor(rand() * Math.min(size(word), level === "hard" ? 5 : 4));
    return { p, side: rand() < 0.5 ? "R" : "L" };
  }
  function letterWalk(word, p, side) {
    const l = chars(word);
    const seq = (side === "R" ? l : l.reverse()).slice(0, p);
    return `ב„${word}” ${dirWord(side)}: ${seq.join(", ")}. ${letterRef(p, side)} היא ${letterAt(word, p, side)}.`;
  }
  // Wrong answers a careless reader would give: the other direction, the next letter, the same spot in a nearby word.
  function letterTraps(list, k, p, side) {
    const word = list[k - 1];
    const other = side === "R" ? "L" : "R";
    return [
      letterAt(word, p, other),
      letterAt(word, p + 1, side),
      letterAt(word, p - 1, side),
      list[k] && letterAt(list[k], p, side),
      list[k - 2] && letterAt(list[k - 2], p, side),
    ];
  }
  const randomIndex = (list) => 1 + Math.floor(rand() * list.length);
  function uniqueExtreme(list, longest) {
    const lens = list.map(size);
    const target = longest ? Math.max(...lens) : Math.min(...lens);
    const hits = lens.map((value, i) => (value === target ? i : -1)).filter((i) => i >= 0);
    return hits.length === 1 ? hits[0] + 1 : 0;
  }
  const lengthsText = (list) => list.map((word) => `${word} (${size(word)})`).join(", ");
  function ask(list, k, level) {
    const word = list[k - 1];
    const { p, side } = letterSpec(word, level);
    return { word, p, side, answer: letterAt(word, p, side), ref: letterRef(p, side), traps: letterTraps(list, k, p, side) };
  }

  const EASY = {
    position(list, level) {
      const k = randomIndex(list);
      const q = ask(list, k, level);
      return {
        prompt: `מהי ${q.ref} של המילה ${ORD[k]}?`,
        choices: letterOptions(q.answer, q.traps),
        answer: q.answer,
        explain: `המילה ${ORD[k]} היא „${q.word}”. ${letterWalk(q.word, q.p, q.side)}`,
      };
    },
    fromEnd(list, level) {
      const m = 2 + Math.floor(rand() * 2);
      const k = list.length - m + 1;
      const q = ask(list, k, level);
      const fromStart = list[m - 1] && letterAt(list[m - 1], q.p, q.side);
      return {
        prompt: `מהי ${q.ref} של המילה ${ORD[m]} מהסוף?`,
        choices: letterOptions(q.answer, [fromStart, ...q.traps]),
        answer: q.answer,
        explain: `המילה ${ORD[m]} מהסוף היא „${q.word}” (במקום ${k} ברשימה). ${letterWalk(q.word, q.p, q.side)}`,
      };
    },
    reversed(list) {
      const n = list.length;
      const k = 1 + Math.floor(rand() * n);
      const answer = list[n - k];
      if (list[k - 1] === answer) return null;
      return {
        prompt: `אם קוראים את הרשימה משמאל לימין, איזו מילה נקראת ${ORD[k]}?`,
        choices: wordOptions(answer, list, [list[k - 1], list[n - k - 1], list[n - k + 1]]),
        answer,
        explain: `משמאל לימין הסדר הפוך: ${list.slice().reverse().join(", ")}. המילה ${ORD[k]} בסדר הזה היא „${answer}”.`,
      };
    },
    contains(list) {
      const x = pick([...PLAIN]);
      const with_ = list.filter((word) => word.includes(x));
      if (with_.length < 1 || with_.length > list.length - 1) return null;
      const total = list.reduce((sum, word) => sum + chars(word).filter((ch) => ch === x).length, 0);
      return {
        prompt: `בכמה מהמילים ברשימה מופיעה האות ${x}?`,
        choices: numberOptions(with_.length, [total], list.length),
        answer: String(with_.length),
        explain: `האות ${x} מופיעה ב: ${with_.join(", ")}. סך הכול ${with_.length === 1 ? "מילה אחת" : `${with_.length} מילים`}.`,
      };
    },
    byLength(list) {
      const lens = list.map(size);
      const L = pick(lens);
      const more = rand() < 0.5;
      const hits = list.filter((word) => (more ? size(word) > L : size(word) === L));
      if (more && hits.length === 0) return null;
      const near = list.filter((word) => size(word) >= L).length;
      return {
        prompt: more ? `בכמה מילים ברשימה יש יותר מ־${L} אותיות?` : `בכמה מילים ברשימה יש בדיוק ${L} אותיות?`,
        choices: numberOptions(hits.length, [near], list.length),
        answer: String(hits.length),
        explain: `מספר האותיות: ${lengthsText(list)}. ${more ? `יותר מ־${L}` : `בדיוק ${L}`}: ${hits.join(", ")}.`,
      };
    },
    whereExtreme(list) {
      const longest = rand() < 0.5;
      const k = uniqueExtreme(list, longest);
      if (!k) return null;
      return {
        prompt: `באיזה מקום ברשימה, כשסופרים מימין, נמצאת המילה ${longest ? "הארוכה" : "הקצרה"} ביותר?`,
        choices: numberOptions(k, [list.length - k + 1], list.length),
        answer: String(k),
        explain: `מספר האותיות: ${lengthsText(list)}. המילה ${longest ? "הארוכה" : "הקצרה"} ביותר היא „${list[k - 1]}”, במקום ${k}.`,
      };
    },
    extremeLetter(list, level) {
      const longest = rand() < 0.6;
      const k = uniqueExtreme(list, longest);
      if (!k) return null;
      const q = ask(list, k, level);
      return {
        prompt: `מהי ${q.ref} של המילה ${longest ? "הארוכה" : "הקצרה"} ביותר ברשימה?`,
        choices: letterOptions(q.answer, q.traps),
        answer: q.answer,
        explain: `המילה ${longest ? "הארוכה" : "הקצרה"} ביותר היא „${q.word}” (${size(q.word)} אותיות). ${letterWalk(q.word, q.p, q.side)}`,
      };
    },
  };

  // Two branches: the answer of the branch not taken is always one of the options.
  function conditional(list, level, condition, conditionText) {
    const n = list.length;
    const [c, d] = shuffle(Array.from({ length: n }, (_, i) => i + 1)).slice(0, 2);
    const yes = ask(list, c, level);
    const no = ask(list, d, level);
    if (yes.answer === no.answer) return null;
    const taken = condition.holds ? yes : no;
    const takenIndex = condition.holds ? c : d;
    return {
      prompt: `אם ${conditionText}, כתבו את ${yes.ref} של המילה ${ORD[c]}. אחרת, כתבו את ${no.ref} של המילה ${ORD[d]}.`,
      choices: letterOptions(taken.answer, [condition.holds ? no.answer : yes.answer, ...taken.traps]),
      answer: taken.answer,
      explain: `${condition.why}, אז התנאי ${condition.holds ? "מתקיים" : "לא מתקיים"} ועוברים למילה ${ORD[takenIndex]}. ${letterWalk(taken.word, taken.p, taken.side)}`,
    };
  }
  const twoIndexes = (list) => shuffle(Array.from({ length: list.length }, (_, i) => i + 1)).slice(0, 2);

  const HARD = {
    ifLonger(list, level) {
      const [a, b] = twoIndexes(list);
      const la = size(list[a - 1]);
      const lb = size(list[b - 1]);
      if (la === lb) return null;
      return conditional(list, level, {
        holds: la > lb,
        why: `ב„${list[a - 1]}” יש ${la} אותיות וב„${list[b - 1]}” יש ${lb}`,
      }, `במילה ${ORD[a]} יש יותר אותיות מאשר במילה ${ORD[b]}`);
    },
    ifContains(list, level) {
      const a = randomIndex(list);
      const word = list[a - 1];
      const inside = [...PLAIN].filter((ch) => word.includes(ch));
      const outside = [...PLAIN].filter((ch) => !word.includes(ch) && list.some((w) => w.includes(ch)));
      const holds = rand() < 0.5;
      const x = pick(holds ? inside : outside);
      if (!x) return null;
      return conditional(list, level, {
        holds,
        why: holds ? `ב„${word}” יש את האות ${x}` : `ב„${word}” אין את האות ${x}`,
      }, `המילה ${ORD[a]} מכילה את האות ${x}`);
    },
    ifEven(list, level) {
      const a = randomIndex(list);
      const la = size(list[a - 1]);
      return conditional(list, level, {
        holds: la % 2 === 0,
        why: `ב„${list[a - 1]}” יש ${la} אותיות (${la % 2 === 0 ? "זוגי" : "אי־זוגי"})`,
      }, `מספר האותיות במילה ${ORD[a]} זוגי`);
    },
    ifBoth(list, level) {
      const [a, b, c] = shuffle(Array.from({ length: list.length }, (_, i) => i + 1)).slice(0, 3);
      const [la, lb, lc] = [a, b, c].map((k) => size(list[k - 1]));
      if (la === lb || la === lc) return null;
      const holds = la > lb && la > lc;
      return conditional(list, level, {
        holds,
        why: `ב„${list[a - 1]}” יש ${la} אותיות, ב„${list[b - 1]}” ${lb} וב„${list[c - 1]}” ${lc}`,
      }, `המילה ${ORD[a]} ארוכה יותר גם מהמילה ${ORD[b]} וגם מהמילה ${ORD[c]}`);
    },
    ifStartsSame(list, level) {
      const [a, b] = twoIndexes(list);
      const fa = chars(list[a - 1])[0];
      const fb = chars(list[b - 1])[0];
      return conditional(list, level, {
        holds: fa === fb,
        why: `„${list[a - 1]}” מתחילה ב־${fa} ו„${list[b - 1]}” מתחילה ב־${fb}`,
      }, `המילה ${ORD[a]} והמילה ${ORD[b]} מתחילות באותה אות`);
    },
    afterExtreme(list, level) {
      const longest = rand() < 0.5;
      const k = uniqueExtreme(list, longest);
      const after = rand() < 0.5;
      const target = after ? k + 1 : k - 1;
      if (!k || target < 1 || target > list.length) return null;
      const q = ask(list, target, level);
      const own = letterAt(list[k - 1], q.p, q.side);
      return {
        prompt: `מהי ${q.ref} של המילה שמיד ${after ? "אחרי" : "לפני"} המילה ה${longest ? "ארוכה" : "קצרה"} ביותר?`,
        choices: letterOptions(q.answer, [own, ...q.traps]),
        answer: q.answer,
        explain: `המילה ה${longest ? "ארוכה" : "קצרה"} ביותר היא „${list[k - 1]}”, ומיד ${after ? "אחריה" : "לפניה"} באה „${q.word}”. ${letterWalk(q.word, q.p, q.side)}`,
      };
    },
    combine(list) {
      const [a, b] = twoIndexes(list);
      const first = chars(list[a - 1])[0];
      const last = chars(list[b - 1]).slice(-1)[0];
      if (FINALS[last] || first === last) return null;
      const answer = first + last;
      const firstB = chars(list[b - 1])[0];
      const lastA = chars(list[a - 1]).slice(-1)[0];
      return {
        prompt: `חברו את האות הראשונה של המילה ${ORD[a]} לאות האחרונה של המילה ${ORD[b]}, בסדר הזה. איזה צירוף מתקבל?`,
        choices: options(answer, [last + first, firstB + lastA, first + firstB, lastA + last].filter((s) => !FINALS[s[0]]), []),
        answer,
        explain: `האות הראשונה של „${list[a - 1]}” היא ${first}, והאות האחרונה של „${list[b - 1]}” היא ${last}. יחד: ${answer}.`,
      };
    },
    spread(list) {
      const lens = list.map(size);
      const max = Math.max(...lens);
      const min = Math.min(...lens);
      if (max === min) return null;
      return {
        prompt: "מה ההפרש בין מספר האותיות במילה הארוכה ביותר לבין מספר האותיות במילה הקצרה ביותר?",
        choices: numberOptions(max - min, [max, min]),
        answer: String(max - min),
        explain: `מספר האותיות: ${lengthsText(list)}. ${max} פחות ${min} = ${max - min}.`,
      };
    },
    total(list) {
      const m = 2 + Math.floor(rand() * 2);
      const words = list.slice(0, m);
      const sum = words.reduce((acc, word) => acc + size(word), 0);
      const extra = size(list[m]);
      return {
        prompt: `כמה אותיות יש בסך הכול ב־${m} המילים הראשונות ברשימה?`,
        choices: numberOptions(sum, [sum + extra]),
        answer: String(sum),
        explain: `${words.map((word) => `${word} (${size(word)})`).join(" + ")} = ${sum}.`,
      };
    },
    countToIndex(list, level) {
      const a = randomIndex(list);
      const t = size(list[a - 1]);
      if (t > list.length || t === a) return null;
      const target = list[t - 1];
      const answer = chars(target)[0];
      return {
        prompt: `ספרו כמה אותיות יש במילה ${ORD[a]}. מהי האות הראשונה מימין של המילה שנמצאת ברשימה במקום הזה?`,
        choices: letterOptions(answer, [chars(list[a - 1])[0], list[t] && chars(list[t])[0], list[t - 2] && chars(list[t - 2])[0], chars(target)[1]]),
        answer,
        explain: `ב„${list[a - 1]}” יש ${t} אותיות. במקום ${t} ברשימה נמצאת „${target}”, והאות הראשונה שלה מימין היא ${answer}.`,
      };
    },
    alphabet(list) {
      const firstSeen = rand() < 0.5;
      const firsts = list.map((word) => base(chars(word)[0]));
      const order = firsts.map((ch) => ABC.indexOf(ch));
      const target = firstSeen ? Math.min(...order) : Math.max(...order);
      const hits = order.filter((value) => value === target).length;
      if (hits !== 1) return null;
      const answer = list[order.indexOf(target)];
      return {
        prompt: `איזו מילה מהרשימה תופיע ${firstSeen ? "ראשונה" : "אחרונה"} אם נסדר את כל המילים לפי סדר האלף־בית?`,
        choices: wordOptions(answer, list.filter((word) => word !== answer)),
        answer,
        explain: `האותיות הראשונות: ${list.map((word) => `${word} (${chars(word)[0]})`).join(", ")}. ${firstSeen ? "הכי מוקדמת" : "הכי מאוחרת"} באלף־בית היא ${ABC[target]}, ולכן „${answer}”.`,
      };
    },
    nextLetter(list) {
      const a = randomIndex(list);
      const first = chars(list[a - 1])[0];
      const at = ABC.indexOf(first);
      const after = rand() < 0.6;
      const idx = after ? at + 1 : at - 1;
      if (at < 0 || idx < 0 || idx >= ABC.length) return null;
      const answer = ABC[idx];
      return {
        prompt: `מהי האות שבאה מיד ${after ? "אחרי" : "לפני"} האות הראשונה של המילה ${ORD[a]}, לפי סדר האלף־בית?`,
        choices: letterOptions(answer, [first, ABC[after ? at - 1 : at + 1], ABC[after ? at + 2 : at - 2]]),
        answer,
        explain: `המילה ${ORD[a]} היא „${list[a - 1]}” והיא מתחילה ב־${first}. באלף־בית, מיד ${after ? "אחרי" : "לפני"} ${first} באה ${answer}.`,
      };
    },
    countLetter(list) {
      const x = pick([...PLAIN]);
      const per = list.map((word) => chars(word).filter((ch) => ch === x).length);
      const total = per.reduce((acc, value) => acc + value, 0);
      const words = per.filter((value) => value > 0).length;
      if (total < 2 || total === words) return null;
      return {
        prompt: `כמה פעמים בסך הכול מופיעה האות ${x} בכל המילים שברשימה?`,
        choices: numberOptions(total, [words]),
        answer: String(total),
        explain: `${list.filter((_, i) => per[i]).map((word, i) => `${word} (${per.filter((v) => v)[i]})`).join(", ")}. סך הכול ${total} פעמים.`,
      };
    },
  };

  const TARGET = 60;
  [["easy", EASY], ["hard", HARD]].forEach(([level, kinds]) => {
    const names = Object.keys(kinds);
    const cap = Math.ceil(TARGET / names.length) + 1;
    const made = Object.fromEntries(names.map((name) => [name, 0]));
    const keys = new Set();
    let added = 0;
    for (let i = 0; i < 6000 && added < TARGET; i += 1) {
      const name = names[i % names.length];
      if (made[name] >= cap) continue;
      const list = makeList(level);
      const q = kinds[name](list, level);
      if (!q || !q.choices || !q.choices.includes(String(q.answer))) continue;
      const key = `syntax:${level}:${list.join(",")}:${q.prompt}`;
      if (keys.has(key)) continue;
      keys.add(key);
      made[name] += 1;
      added += 1;
      QUESTIONS.syntax.push({ level, list, prompt: q.prompt, choices: q.choices, answer: String(q.answer), explain: q.explain, key, kind: name });
    }
  });
}());

// ---------------------------------------------------------------- shape series

(function buildShapeBank() {
  const rand = makeSeededRandom(20261222);
  const BLACK = "#1c1b19";
  const WHITE = "#ffffff";
  const ORANGE = "#e0573a";
  const COLOR = { [BLACK]: "שחור", [WHITE]: "לבן", [ORANGE]: "כתום" };
  const KIND = { circle: "עיגול", square: "ריבוע", triangle: "משולש", pentagon: "מחומש", hexagon: "משושה", star: "כוכב", cross: "צלב" };
  const UNITS = { circle: "עיגולים", square: "ריבועים", triangle: "משולשים", star: "כוכבים" };

  const pick = (list) => list[Math.floor(rand() * list.length)];
  const int = (lo, hi) => lo + Math.floor(rand() * (hi - lo + 1));
  const mod = (n, m) => ((n % m) + m) % m;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  function shuffle(list) {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rand() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
  const distinct = (count, list) => shuffle(list).slice(0, count);
  function canon(value) {
    if (Array.isArray(value)) return `[${value.map(canon).join(",")}]`;
    if (value && typeof value === "object") {
      return `{${Object.keys(value).filter((k) => value[k] !== undefined).sort().map((k) => `${k}:${canon(value[k])}`).join(",")}}`;
    }
    return JSON.stringify(value);
  }
  const steps = (k, one, many) => (k === 1 ? one : `${k} ${many}`);
  const sorted = (list) => list.slice().sort((a, b) => a - b);

  // The pattern is shown at least twice, and every wrong option breaks exactly one rule.
  const EASY = {
    orbit() {
      const kind = pick(["circle", "square", "hexagon", "pentagon", "star"]);
      const k = pick([1, 2, 3]);
      const s = int(0, 7);
      const alternate = rand() < 0.6;
      const fills = alternate ? shuffle([BLACK, WHITE]) : [pick([BLACK, WHITE])];
      const frame = (i) => ({ kind, size: 40, fill: fills[i % fills.length], orbit: mod(s + i * k, 8) });
      const n = 5;
      const answer = frame(n);
      return {
        sequence: range(n).map(frame),
        answer,
        wrong: [
          { ...answer, orbit: mod(answer.orbit + 1, 8) },
          { ...answer, orbit: mod(s - n * k, 8) },
          alternate ? { ...answer, fill: fills[(n + 1) % 2] } : { ...answer, orbit: mod(answer.orbit - 1, 8) },
        ],
        explain: `הנקודה הכתומה זזה ${steps(k, "מקום אחד", "מקומות")} עם כיוון השעון בכל צעד${alternate ? ", והמילוי של הצורה מתחלף בין שחור ללבן" : ", והצורה עצמה לא משתנה"}.`,
      };
    },
    wheel() {
      const sectors = pick([4, 6, 8]);
      const step = sectors === 4 ? 1 : pick([1, 2]);
      const dir = rand() < 0.6 ? 1 : -1;
      const wide = sectors > 4 && rand() < 0.5;
      const s = int(0, sectors - 1);
      const fill = pick([BLACK, ORANGE]);
      const block = (a) => sorted(wide ? [a, mod(a + 1, sectors)] : [a]);
      const frame = (i) => ({ kind: "wheel", sectors, fill, shade: block(mod(s + dir * step * i, sectors)) });
      const n = 5;
      const answer = frame(n);
      return {
        sequence: range(n).map(frame),
        answer,
        wrong: [
          { ...answer, shade: block(mod(s - dir * step * n, sectors)) },
          { ...answer, shade: block(mod(s + dir * (step + 1) * n, sectors)) },
          frame(n - 1),
        ],
        explain: `השטח הצבוע מסתובב ${step === 1 ? "בפלח אחד" : `ב־${step} פלחים`} ${dir === 1 ? "עם" : "נגד"} כיוון השעון בכל צעד.`,
      };
    },
    sides() {
      const up = rand() < 0.6;
      const start = up ? pick([3, 4]) : 8;
      const d = up ? 1 : -1;
      const cycle = rand() < 0.5 ? distinct(2, [BLACK, WHITE, ORANGE]) : distinct(3, [BLACK, WHITE, ORANGE]);
      const frame = (i) => ({ kind: "polygon", sides: start + d * i, fill: cycle[i % cycle.length] });
      const n = 4;
      const answer = frame(n);
      return {
        sequence: range(n).map(frame),
        answer,
        wrong: [
          { ...answer, sides: answer.sides + d },
          { ...answer, sides: answer.sides - d },
          { ...answer, fill: cycle[(n + 1) % cycle.length] },
        ],
        explain: `בכל צעד ${up ? "נוספת" : "יורדת"} צלע אחת, והצבעים חוזרים במחזור של ${cycle.length}: ${cycle.map((c) => COLOR[c]).join(", ")}.`,
      };
    },
    count() {
      const unit = pick(Object.keys(UNITS));
      const up = rand() < 0.6;
      const n = pick([4, 5]);
      const start = up ? int(1, 9 - n - 1) : int(n + 2, 9);
      const d = up ? 1 : -1;
      const alternate = rand() < 0.5;
      const fills = alternate ? shuffle([BLACK, WHITE]) : [pick([BLACK, ORANGE])];
      const frame = (i) => ({ kind: "group", unit, count: start + d * i, fill: fills[i % fills.length] });
      const answer = frame(n);
      const otherUnit = pick(Object.keys(UNITS).filter((u) => u !== unit));
      return {
        sequence: range(n).map(frame),
        answer,
        wrong: [
          { ...answer, count: answer.count + d },
          { ...answer, count: answer.count - d },
          alternate ? { ...answer, fill: fills[(n + 1) % 2] } : { ...answer, unit: otherUnit },
        ],
        explain: `בכל צעד ${up ? "נוספת" : "יורדת"} צורה אחת${alternate ? ", והמילוי מתחלף בין שחור ללבן" : ""}. לכן בשלב הבא יש ${answer.count} ${UNITS[unit]}.`,
      };
    },
    swap() {
      const [a, b, c] = distinct(3, ["circle", "square", "triangle", "hexagon", "star"]);
      const innerFill = pick([BLACK, ORANGE]);
      const outerFill = WHITE;
      const frame = (i) => (i % 2 === 0
        ? { kind: a, fill: outerFill, inner: { kind: b, fill: innerFill } }
        : { kind: b, fill: outerFill, inner: { kind: a, fill: innerFill } });
      const n = 5;
      const answer = frame(n);
      return {
        sequence: range(n).map(frame),
        answer,
        wrong: [
          frame(n - 1),
          { ...answer, inner: { kind: c, fill: innerFill } },
          { ...answer, inner: { kind: a, fill: innerFill === BLACK ? ORANGE : BLACK } },
        ],
        explain: `ה${KIND[a]} וה${KIND[b]} מחליפים מקום בכל צעד: פעם אחת בחוץ ופעם אחת בפנים. לכן עכשיו ה${KIND[b]} בחוץ וה${KIND[a]} בפנים.`,
      };
    },
    mirror() {
      const long = rand() < 0.5;
      const kinds = distinct(long ? 4 : 3, ["circle", "square", "triangle", "hexagon", "star", "cross", "pentagon"]);
      const items = kinds.map((kind) => ({ kind, fill: pick([BLACK, WHITE, ORANGE]) }));
      const half = items.slice(0, items.length);
      const sequence = half.concat(half.slice(1).reverse()).slice(0, half.length * 2 - 1);
      const answer = items[0];
      const repeat = items[1];
      return {
        sequence,
        answer,
        wrong: [
          repeat,
          { ...answer, fill: answer.fill === WHITE ? BLACK : WHITE },
          items[items.length - 1],
        ],
        explain: "הסדרה בנויה כמו מראה: אחרי הצורה שבאמצע הצורות חוזרות בסדר הפוך, ולכן הצורה האחרונה היא כמו הראשונה.",
      };
    },
  };

  const HARD = {
    orbitGrow() {
      const kinds = distinct(3, ["circle", "square", "hexagon", "pentagon", "star"]);
      const s = int(0, 7);
      const fill = pick([BLACK, WHITE]);
      const pos = (i) => mod(s + (i * (i + 1)) / 2, 8);
      const frame = (i) => ({ kind: kinds[i % 3], size: 40, fill, orbit: pos(i) });
      const n = 5;
      const answer = frame(n);
      return {
        sequence: range(n).map(frame),
        answer,
        wrong: [
          { ...answer, orbit: mod(pos(n - 1) + n - 1, 8) },
          { ...answer, orbit: mod(pos(n) + 1, 8) },
          { ...answer, kind: kinds[(n + 1) % 3] },
        ],
        explain: `הנקודה הכתומה מתקדמת עם כיוון השעון, ובכל צעד במקום אחד יותר: 1, 2, 3, 4, ועכשיו 5. במקביל הצורות חוזרות במחזור של שלוש (${kinds.map((k) => KIND[k]).join(", ")}).`,
      };
    },
    twoWheel() {
      const a0 = int(0, 7);
      const b0 = int(0, 7);
      const da = pick([1, -1]);
      const db = pick([2, -2, 3, -3]);
      const n = 5;
      const A = (i) => mod(a0 + da * i, 8);
      const Bp = (i) => mod(b0 + db * i, 8);
      if (range(n + 1).some((i) => A(i) === Bp(i))) return null;
      const frame = (i) => ({ kind: "wheel", sectors: 8, fill: BLACK, shade: [A(i)], shade2: [Bp(i)] });
      const answer = frame(n);
      const dirText = (d) => `${steps(Math.abs(d), "בפלח אחד", "פלחים")} ${d > 0 ? "עם" : "נגד"} כיוון השעון`.replace(/^(\d)/, "ב־$1");
      return {
        sequence: range(n).map(frame),
        answer,
        wrong: [
          { ...answer, shade2: [mod(b0 - db * n, 8)] },
          { ...answer, shade: [mod(a0 - da * n, 8)] },
          { ...answer, shade: [Bp(n)], shade2: [A(n)] },
        ],
        explain: `שני פלחים זזים בנפרד: השחור ${dirText(da)}, והכתום ${dirText(db)}.`,
      };
    },
    balance() {
      const start = pick([3, 4]);
      const total = start + pick([4, 5]);
      const fills = shuffle([BLACK, ORANGE]);
      const frame = (i) => ({ kind: "polygon", sides: start + i, dots: total - start - i, fill: fills[i % 2] });
      const n = 4;
      const answer = frame(n);
      return {
        sequence: range(n).map(frame),
        answer,
        wrong: [
          { ...answer, dots: answer.dots + 1 },
          { ...answer, sides: answer.sides + 1 },
          { ...answer, fill: fills[(n + 1) % 2] },
        ],
        explain: `בכל צעד נוספת צלע ויורדת נקודה, כך שצלעות ועוד נקודות הם תמיד ${total}. הצבע מתחלף בכל צעד. לכן הבאה היא בעלת ${answer.sides} צלעות ${answer.dots ? `עם ${steps(answer.dots, "נקודה אחת", "נקודות")}` : "ובלי נקודות"}.`,
      };
    },
    countPattern() {
      const unit = pick(Object.keys(UNITS));
      const mode = pick(["fib", "weave", "weave"]);
      const fill = pick([BLACK, ORANGE]);
      if (mode === "fib") {
        const counts = rand() < 0.5 ? [1, 1, 2, 3, 5] : [1, 2, 3, 5];
        const answer = { kind: "group", unit, count: 8, fill };
        return {
          sequence: counts.map((count) => ({ kind: "group", unit, count, fill })),
          answer,
          wrong: [{ ...answer, count: 7 }, { ...answer, count: 6 }, { ...answer, count: 9 }],
          explain: `כל מספר צורות הוא סכום שני הקודמים לו: ${counts.join(", ")}, ולכן הבא הוא 3 + 5 = 8.`,
        };
      }
      const a = int(1, 3);
      const b = int(6, 9);
      const units = distinct(2, Object.keys(UNITS));
      const frame = (i) => (i % 2 === 0
        ? { kind: "group", unit: units[0], count: a + i / 2, fill }
        : { kind: "group", unit: units[1], count: b - (i - 1) / 2, fill });
      const n = 5;
      const answer = frame(n);
      return {
        sequence: range(n).map(frame),
        answer,
        wrong: [
          { ...answer, count: answer.count + 1 },
          { ...answer, count: answer.count - 1 },
          { ...frame(n + 1), unit: units[0] },
        ],
        explain: `שתי סדרות שזורות: ב${UNITS[units[0]]} נוספת צורה בכל פעם (${a}, ${a + 1}, ${a + 2}), וב${UNITS[units[1]]} יורדת צורה (${b}, ${b - 1}, ומכאן ${b - 2}).`,
      };
    },
    nested() {
      const kinds = distinct(3, ["circle", "square", "triangle", "hexagon", "star"]);
      const fills = shuffle([BLACK, ORANGE]);
      const frame = (i) => ({ kind: kinds[i % 3], fill: WHITE, inner: { kind: kinds[(i + 2) % 3], fill: fills[i % 2] } });
      const n = 5;
      const answer = frame(n);
      return {
        sequence: range(n).map(frame),
        answer,
        wrong: [
          { ...answer, inner: { kind: kinds[(n + 1) % 3], fill: answer.inner.fill } },
          { ...answer, inner: { kind: answer.inner.kind, fill: fills[(n + 1) % 2] } },
          { ...answer, kind: answer.inner.kind, inner: { kind: answer.kind, fill: answer.inner.fill } },
        ],
        explain: `הצורה החיצונית עוברת במחזור של שלוש (${kinds.map((k) => KIND[k]).join(", ")}), והצורה הפנימית היא תמיד הצורה החיצונית מהשלב הקודם. הצבע של הצורה הפנימית מתחלף בכל צעד.`,
      };
    },
    spin() {
      const base = pick([30, 45]);
      const start = pick([0, 90, 180, 270]);
      const angle = (i) => mod(start + (base * i * (i + 1)) / 2, 360);
      const frame = (i) => ({ kind: "arrow", rotate: angle(i), dots: i % 2 });
      const n = 5;
      const answer = frame(n);
      return {
        sequence: range(n).map(frame),
        answer,
        wrong: [
          { ...answer, rotate: mod(angle(n - 1) + base * (n - 1), 360) },
          { ...answer, rotate: mod(answer.rotate + base, 360) },
          { ...answer, dots: 1 - answer.dots },
        ],
        explain: `החץ מסתובב עם כיוון השעון, והסיבוב גדל בכל צעד: ${base}, ${base * 2}, ${base * 3}, ${base * 4}, ועכשיו ${base * 5} מעלות. במקביל הנקודה מופיעה רק בכל צעד שני.`,
      };
    },
    weave() {
      const rot = pick([90, -90]);
      const kind = pick(["triangle", "arrow"]);
      const fill = pick([BLACK, ORANGE]);
      const other = pick(["circle", "square", "hexagon"]);
      const s = int(0, 7);
      const k = pick([1, 2]);
      const start = pick([0, 90, 180, 270]);
      const frame = (i) => (i % 2 === 0
        ? { kind, fill, rotate: mod(start + rot * (i / 2), 360) }
        : { kind: other, size: 40, fill: WHITE, orbit: mod(s + k * ((i - 1) / 2), 8) });
      const n = 6;
      const answer = frame(n);
      return {
        sequence: range(n).map(frame),
        answer,
        wrong: [
          frame(n + 1),
          { ...answer, rotate: mod(answer.rotate - rot, 360) },
          { ...answer, rotate: mod(answer.rotate + rot, 360) },
        ],
        explain: `שתי סדרות שזורות: במקומות האי־זוגיים ה${KIND[kind] || "חץ"} מסתובב ברבע סיבוב ${rot > 0 ? "עם" : "נגד"} כיוון השעון, ובמקומות הזוגיים הנקודה הכתומה זזה ${steps(k, "מקום אחד", "מקומות")}. השלב הבא שייך לסדרה הראשונה.`,
      };
    },
    rhythm() {
      const kinds = distinct(2, ["circle", "square", "hexagon", "star", "pentagon"]);
      const colors = shuffle([BLACK, WHITE, ORANGE]);
      const s = int(0, 7);
      const frame = (i) => ({ kind: kinds[i % 2], size: 40, fill: colors[i % 3], orbit: mod(s + i, 8) });
      const n = 6;
      const answer = frame(n);
      return {
        sequence: range(n).map(frame),
        answer,
        wrong: [
          { ...answer, fill: colors[(n + 1) % 3] },
          { ...answer, kind: kinds[(n + 1) % 2] },
          { ...answer, orbit: mod(answer.orbit - 1, 8) },
        ],
        explain: `שלושה חוקים במקביל: הצורות מתחלפות במחזור של 2, הצבעים במחזור של 3 (${colors.map((c) => COLOR[c]).join(", ")}), והנקודה הכתומה זזה מקום אחד עם כיוון השעון.`,
      };
    },
  };

  // Hand-written items always had the answer first; spread it over the four options.
  QUESTIONS.shapes.forEach((question) => {
    const correct = question.choices[question.answer];
    question.choices = shuffle(question.choices);
    question.answer = question.choices.indexOf(correct);
  });

  const TARGET = 48;
  [["easy", EASY], ["hard", HARD]].forEach(([level, kinds]) => {
    const names = Object.keys(kinds);
    const cap = Math.ceil(TARGET / names.length) + 2;
    const made = Object.fromEntries(names.map((name) => [name, 0]));
    const keys = new Set();
    let added = 0;
    for (let i = 0; i < 20000 && added < TARGET; i += 1) {
      const name = names[Math.floor(i / 40) % names.length];
      if (made[name] >= Math.min(cap, Math.floor(i / (40 * names.length)) + 1)) continue;
      const q = kinds[name]();
      if (!q) continue;
      const all = [q.answer, ...q.wrong];
      if (new Set(all.map(canon)).size !== 4) continue;
      const key = `shapes:${canon(q.sequence)}`;
      if (keys.has(key)) continue;
      keys.add(key);
      made[name] += 1;
      added += 1;
      const choices = shuffle(all);
      QUESTIONS.shapes.push({ level, sequence: q.sequence, choices, answer: choices.indexOf(q.answer), explain: q.explain, key, kind: name });
    }
  });
}());

// ---------------------------------------------------------------- irrigation station (rules document)

(function buildIrrigationBank() {
  const rand = makeSeededRandom(20261225);
  const STATUS = ["תקין", "אזהרה", "שגיאה", "תקיעה"];
  const PARTS = ["מים", "חנקן", "זרחן", "אשלגן", "מגן"];
  const PIPES = ["מים", "דשן", "מגן"];
  const PIPE_PARTS = { "מים": [0], "דשן": [1, 2, 3], "מגן": [4] };
  const TRAY = 24;
  const int = (lo, hi) => lo + Math.floor(rand() * (hi - lo + 1));
  const pick = (list) => list[Math.floor(rand() * list.length)];
  function shuffle(list) {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rand() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
  const num = (x) => (x < 0 ? `−${-x}` : String(x));
  const total = (rec) => rec.reduce((a, b) => a + b, 0);
  const recipeText = (rec) => rec.map((x, i) => `${PARTS[i]} ${num(x)}`).join(", ");
  const sumText = (rec) => `${rec.map(num).join(" + ")} = ${num(total(rec))}`;
  const needs = (rec, pipe) => PIPE_PARTS[pipe].some((i) => rec[i] > 0);
  function pipesText(closed) {
    if (!closed.length) return "כל הצינורות פתוחים.";
    if (closed.length === 1) return `צינור ה${closed[0]} סגור.`;
    return `צינורות ה${closed[0]} וה${closed[1]} סגורים.`;
  }

  // Splits `sum` into positive whole parts on the chosen places; the other places stay 0.
  function recipe(sum, zeros, step) {
    const rec = [0, 0, 0, 0, 0];
    let left = sum / step;
    const places = shuffle([0, 1, 2, 3, 4]).slice(0, Math.min(5 - zeros, left));
    places.forEach((place, i) => {
      const rest = places.length - i - 1;
      const part = i === places.length - 1 ? left : int(1, Math.max(1, left - rest));
      rec[place] = part * step;
      left -= part;
    });
    return rec;
  }

  // Runs the checks in the order of the document and stops at the first one that fails.
  function run(v) {
    const rec = v.rec;
    const sum = total(rec);
    const notes = [];
    const negative = rec.findIndex((x) => x < 0);
    if (negative >= 0) return { status: "שגיאה", why: `${PARTS[negative]} ${num(rec[negative])} הוא ערך שלילי, וזה אסור: שגיאה. בדיקת המתכון באה ראשונה, אז לא ממשיכים לצינורות ולמשטח.` };
    const broken = rec.findIndex((x) => !Number.isInteger(x));
    if (broken >= 0) return { status: "שגיאה", why: `${PARTS[broken]} ${rec[broken]} הוא לא מספר שלם: שגיאה. בדיקת המתכון באה ראשונה, אז לא ממשיכים לצינורות ולמשטח.` };
    if (sum > 100) return { status: "שגיאה", why: `הסכום הוא ${sumText(rec)}, מעל 100: שגיאה. בדיקת המתכון באה ראשונה, אז לא ממשיכים לצינורות ולמשטח.` };
    notes.push(`הסכום הוא ${sumText(rec)}, אז המתכון תקין.`);
    for (const pipe of v.closed) {
      const used = PIPE_PARTS[pipe].map((i) => `${PARTS[i]} ${rec[i]}`).join(", ");
      if (needs(rec, pipe)) return { status: "תקיעה", why: `${notes.join(" ")} צינור ה${pipe} סגור, והמתכון צריך ממנו (${used}): תקיעה.` };
      notes.push(`צינור ה${pipe} סגור, אבל המתכון לא צריך ממנו כלום (${used}), אז זה לא מפריע.`);
    }
    const free = TRAY - v.used;
    const need = v.plant[0] * v.plant[1];
    if (need > free) return { status: "תקיעה", why: `${notes.join(" ")} השתיל ${v.plant[0]}×${v.plant[1]} תופס ${need} תאים, ופנויים רק ${TRAY} − ${v.used} = ${free}: תקיעה.` };
    notes.push(`השתיל תופס ${need} תאים, ופנויים ${free}, אז יש מקום.`);
    if (sum < 40) return { status: "אזהרה", why: `${notes.join(" ")} הסכום ${sum} קטן מ־40: אזהרה (המערכת רצה בכל זאת).` };
    return { status: "תקין", why: `${notes.join(" ")} הסכום ${sum} הוא 40 ומעלה: תקין.` };
  }

  // How many things in the scenario are there to trip over.
  function traps(v) {
    const sum = total(v.rec);
    let count = 0;
    if (v.rec.some((x) => x < 0 || !Number.isInteger(x)) || sum > 100) count += 1;
    count += v.closed.length;
    const free = TRAY - v.used;
    const need = v.plant[0] * v.plant[1];
    if (need > free) count += 1;
    if (need === free || need === free + 1) count += 1;
    if ([39, 40, 100, 101].includes(sum)) count += 1;
    if (v.closed.includes("דשן") && [1, 2, 3].filter((i) => v.rec[i] > 0).length === 1) count += 1;
    return count;
  }

  function plantFor(cells) {
    const pairs = [];
    for (let r = 1; r <= 4; r += 1) for (let c = 1; c <= 6; c += 1) if (r * c === cells) pairs.push([r, c]);
    return pairs.length ? pick(pairs) : null;
  }

  function scenario(level) {
    const hard = level === "hard";
    const step = hard ? 1 : 5;
    const sum = hard
      ? pick([int(15, 39), int(40, 99), int(40, 99), 100, 40, 39, int(101, 106)])
      : pick([5 * int(4, 7), 5 * int(8, 20), 5 * int(8, 20), 5 * int(21, 22)]);
    const rec = recipe(sum, hard ? pick([0, 1, 1, 2, 3]) : pick([0, 0, 1, 2]), step);
    if (hard && sum <= 100 && rand() < 0.2) {
      const i = rec.findIndex((x) => x > 0);
      if (rand() < 0.5) rec[i] = -int(1, 9);
      else rec[i] += 0.5;
    }
    const closed = [];
    PIPES.forEach((pipe) => {
      const chance = needs(rec, pipe) ? (hard ? 0.25 : 0.12) : (hard ? 0.65 : 0.3);
      if (rand() < chance && closed.length < 2) closed.push(pipe);
    });
    const used = hard ? int(0, 20) : int(0, 14);
    let plant = [int(1, 4), int(1, 5)];
    if (hard && rand() < 0.45) plant = plantFor(TRAY - used + pick([0, 0, 1])) || plant;
    return { rec, closed, used, plant };
  }

  function describe(v) {
    return `${recipeText(v.rec)}. ${pipesText(v.closed)} במשטח ${v.used} תאים תפוסים, והשתיל החדש בגודל ${v.plant[0]}×${v.plant[1]}.`;
  }

  function options(answer, candidates) {
    const out = [String(answer)];
    for (const c of candidates) {
      if (out.length === 4) break;
      if (Number.isInteger(c) && c >= 0 && !out.includes(String(c))) out.push(String(c));
    }
    for (let step = 1; out.length < 4; step += 1) {
      [answer + step, answer - step].forEach((c) => { if (out.length < 4 && c >= 0 && !out.includes(String(c))) out.push(String(c)); });
    }
    return shuffle(out);
  }

  // A valid recipe with every pipe it needs open.
  function cleanRecipe(lo, hi, zeros = int(0, 2)) {
    return recipe(int(lo, hi), zeros, 1);
  }

  const makers = {
    status(level) {
      const v = scenario(level);
      if (level === "hard" && traps(v) < 2) return null;
      const r = run(v);
      return { prompt: `${describe(v)} מה יוצג בלוח?`, choices: STATUS.slice(), answer: r.status, explain: r.why, tag: r.status };
    },
    air() {
      const rec = recipe(5 * int(8, 19), pick([0, 1]), 5);
      const sum = total(rec);
      return {
        prompt: `${recipeText(rec)}. כמה אחוזי אוויר יש במתכון?`,
        choices: options(100 - sum, [sum, 100 - sum + 5, 100 - sum - 5]),
        answer: String(100 - sum),
        explain: `הסכום הוא ${sumText(rec)}. מה שנשאר עד 100 הוא אוויר: 100 − ${sum} = ${100 - sum}.`,
      };
    },
    cells() {
      const used = int(0, 14);
      const plant = [int(1, 4), int(1, 5)];
      const need = plant[0] * plant[1];
      const left = TRAY - used - need;
      if (left < 0) return null;
      return {
        prompt: `במשטח ${used} תאים תפוסים. נכנס שתיל בגודל ${plant[0]}×${plant[1]}. כמה תאים יישארו פנויים?`,
        choices: options(left, [TRAY - need, TRAY - used, TRAY - used - plant[0] - plant[1]]),
        answer: String(left),
        explain: `במשטח ${TRAY} תאים, ${used} תפוסים, אז ${TRAY - used} פנויים. השתיל תופס ${plant[0]} × ${plant[1]} = ${need} תאים, ונשארים ${TRAY - used} − ${need} = ${left}.`,
      };
    },
    missing() {
      const rec = cleanRecipe(40, 95, 0);
      const air = 100 - total(rec);
      const others = total(rec.slice(0, 4));
      return {
        prompt: `${recipeText(rec.slice(0, 4))}, ומגן לא ידוע. במתכון יש ${air}% אוויר. כמה מגן יש במתכון?`,
        choices: options(rec[4], [100 - others, others, air, rec[4] + air]),
        answer: String(rec[4]),
        explain: `בלי האוויר, הרכיבים מגיעים ל־100 − ${air} = ${100 - air}. ארבעת הערכים הידועים: ${others}. אז מגן = ${100 - air} − ${others} = ${rec[4]}.`,
      };
    },
    maxShield() {
      const rec = cleanRecipe(45, 92, int(0, 1));
      const others = total(rec.slice(0, 4));
      if (others >= 100 || others < 30) return null;
      const answer = 100 - others;
      return {
        prompt: `${recipeText(rec.slice(0, 4))}. מה ערך המגן הגדול ביותר שאפשר להזין בלי לקבל שגיאה?`,
        choices: options(answer, [answer - 1, answer + 1, others, Math.max(0, 40 - others)]),
        answer: String(answer),
        explain: `הסכום חייב להיות 100 לכל היותר. ארבעת הערכים הם ${others}, אז מגן יכול להיות עד 100 − ${others} = ${answer}.`,
      };
    },
    minAdd() {
      const rec = recipe(int(12, 38), int(0, 2), 1);
      const sum = total(rec);
      const answer = 40 - sum;
      return {
        prompt: `${recipeText(rec)}. כל הצינורות פתוחים ויש מקום במשטח. כמה אחוזים לכל הפחות צריך להוסיף למים כדי שהלוח לא יציג אזהרה?`,
        choices: options(answer, [answer + 1, 100 - sum, answer - 1, sum]),
        answer: String(answer),
        explain: `הסכום הוא ${sumText(rec)}. אזהרה מופיעה כשהסכום קטן מ־40, אז צריך להגיע בדיוק ל־40: 40 − ${sum} = ${answer}.`,
      };
    },
    closable() {
      const rec = recipe(int(40, 100), pick([1, 2, 2, 3, 3]), 1);
      const free = PIPES.filter((pipe) => !needs(rec, pipe));
      const notes = PIPES.map((pipe) => {
        const used = PIPE_PARTS[pipe].map((i) => `${PARTS[i]} ${rec[i]}`).join(", ");
        return needs(rec, pipe) ? `צינור ה${pipe} נחוץ (${used}).` : `צינור ה${pipe} לא נחוץ (${used}).`;
      });
      return {
        prompt: `${recipeText(rec)}. יש מקום במשטח. כמה מבין שלושת הצינורות אפשר לסגור בלי לגרום לתקיעה?`,
        choices: ["0", "1", "2", "3"],
        answer: String(free.length),
        explain: `${notes.join(" ")} צינור שסגור לא מפריע רק אם כל הרכיבים שהוא מזין הם 0. אפשר לסגור ${free.length}.`,
        tag: String(free.length),
      };
    },
    twoPlants() {
      const rec = cleanRecipe(25, 100);
      const sum = total(rec);
      const used = int(0, 12);
      const first = [int(1, 4), int(1, 4)];
      const second = [int(1, 4), int(2, 5)];
      const a = first[0] * first[1];
      const b = second[0] * second[1];
      const free = TRAY - used;
      if (a > free) return null;
      const fits = b <= free - a;
      const answer = fits ? (sum < 40 ? "אזהרה" : "תקין") : "תקיעה";
      return {
        prompt: `${recipeText(rec)}. כל הצינורות פתוחים. במשטח ${used} תאים תפוסים. קודם נכנס שתיל ${first[0]}×${first[1]}, ואחריו שתיל ${second[0]}×${second[1]}. מה יוצג בלוח בריצה של השתיל השני?`,
        choices: STATUS.slice(),
        answer,
        explain: `המתכון תקין (סכום ${sum}). פנויים ${free} תאים, השתיל הראשון תופס ${a} ונשארים ${free - a}. השתיל השני תופס ${b}: ${fits ? `יש מקום, והסכום ${sum} ${sum < 40 ? "קטן מ־40: אזהרה" : "הוא 40 ומעלה: תקין"}.` : "אין מספיק מקום: תקיעה."}`,
        tag: answer,
      };
    },
  };

  const PLAN = {
    easy: { status: 14, air: 6, cells: 6 },
    hard: { status: 24, missing: 5, maxShield: 4, minAdd: 4, closable: 5, twoPlants: 6 },
  };
  Object.entries(PLAN).forEach(([level, plan]) => {
    const keys = new Set();
    Object.entries(plan).forEach(([kind, target]) => {
      const tags = {};
      const spread = kind === "status" ? 4 : kind === "twoPlants" ? 3 : 4;
      let made = 0;
      for (let i = 0; i < 8000 && made < target; i += 1) {
        const q = makers[kind](level);
        if (!q || !q.choices.includes(q.answer) || new Set(q.choices).size !== q.choices.length) continue;
        if (q.tag && (tags[q.tag] || 0) >= Math.ceil(target / spread)) continue;
        const key = `irrigation:${level}:${q.prompt}`;
        if (keys.has(key)) continue;
        keys.add(key);
        if (q.tag) tags[q.tag] = (tags[q.tag] || 0) + 1;
        made += 1;
        QUESTIONS.nabiya.push({ level, prompt: q.prompt, choices: q.choices, answer: q.answer, explain: q.explain, key, kind });
      }
    });
  });
}());
