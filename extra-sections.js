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
    exam: { examples: 0, test: 10 },
  },
});
EXAM_SECONDS.instructions = 700;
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
    for (let i = 0; i < 800 && QUESTIONS.instructions.filter((question) => question.level === level).length < 60; i += 1) {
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

  const GREEN = "#8fcf9f";
  const BLUE = "#8ac4ec";
  const PURPLE = "#b99be6";
  const YELLOW = "#f5cf57";
  Object.assign(COLOR, { [GREEN]: "ירוק", [BLUE]: "תכלת", [PURPLE]: "סגול", [YELLOW]: "צהוב" });
  const BRIGHT = [GREEN, BLUE, PURPLE, YELLOW, ORANGE];
  const colorList = (list) => list.map((c) => COLOR[c]).join(", ");
  const withClock = (d) => `${d > 0 ? "עם" : "נגד"} כיוון השעון`;
  const scene = (items) => ({ kind: "scene", items });

  // Two of the rules are taken, and the options are all four mixes of right and wrong in them. No option is
  // "the one most like the others", so the answer cannot be guessed without both rules.
  // `draw` gets the value of every rule; `rules` holds [right, wrong] for each.
  function mixed(draw, rules) {
    const right = Object.fromEntries(Object.entries(rules).map(([name, pair]) => [name, pair[0]]));
    const [a, b] = distinct(2, Object.keys(rules));
    const wrongA = { [a]: rules[a][1] };
    const wrongB = { [b]: rules[b][1] };
    return {
      answer: draw(right),
      wrong: [draw({ ...right, ...wrongA }), draw({ ...right, ...wrongB }), draw({ ...right, ...wrongA, ...wrongB })],
    };
  }

  // Three or four places in a box. A coloured mark goes round, and the shape it leaves turns into the other one.
  function trail(hard) {
    const spots = hard ? [[18, 18], [46, 18], [46, 46], [18, 46]] : [[17, 20], [47, 20], [32, 46]];
    const kinds = distinct(2, ["circle", "triangle", "square"]);
    const marks = hard ? distinct(3, [BLACK, ORANGE, BLUE, GREEN]) : [BLACK];
    const dir = pick([1, -1]);
    const n = hard ? 5 : 4;
    const states = [{ at: int(0, spots.length - 1), types: spots.map(() => int(0, 1)) }];
    if (new Set(states[0].types).size === 1) return null;
    for (let i = 0; i < n; i += 1) {
      const { at, types } = states[i];
      states.push({ at: mod(at + dir, spots.length), types: types.map((type, spot) => (spot === at ? 1 - type : type)) });
    }
    const draw = ({ at, types, mark }) => scene(spots.map(([x, y], spot) => ({ kind: kinds[types[spot]], x, y, size: 24, fill: spot === at ? mark : WHITE })));
    const end = states[n];
    const rules = { at: [end.at, pick([states[n - 1].at, mod(end.at + dir, spots.length)])], types: [end.types, pick([states[n - 1].types, end.types.map((type, spot) => (spot === end.at ? 1 - type : type))])] };
    if (hard) rules.mark = [marks[n % 3], marks[(n + 1) % 3]];
    return {
      sequence: states.slice(0, n).map((state, i) => draw({ ...state, mark: marks[i % marks.length] })),
      ...mixed((v) => draw({ mark: marks[n % marks.length], ...v }), rules),
      explain: `הצורה הצבועה עוברת בכל צעד מקום אחד ${withClock(dir)}, ובמקום שהצבע עזב הצורה מתחלפת: ${KIND[kinds[0]]} הופך ל${KIND[kinds[1]]}, ו${KIND[kinds[1]]} הופך ל${KIND[kinds[0]]}.${hard ? ` גם הצבע עצמו מתחלף, במחזור של שלושה: ${colorList(marks)}.` : ""}`,
    };
  }

  // A shape that stretches or squashes a little in every step.
  function stretch(hard) {
    const kind = pick(hard ? ["peak", "rect", "ellipse", "rhombus"] : ["peak", "rect", "rhombus"]);
    const n = 4;
    const grow = rand() < 0.5;
    const width = (i) => (grow ? 12 + 9 * i : 48 - 9 * i);
    const height = (i) => (hard ? (grow ? 52 - 9 * i : 16 + 9 * i) : 46);
    const colors = hard ? distinct(3, BRIGHT) : shuffle([WHITE, pick(BRIGHT)]);
    const tip = kind === "peak" ? int(0, 1) : 0;
    const draw = ({ w, h, fill, turn }) => scene([{ kind, w, h, fill, rotate: turn ? 180 : 0 }]);
    const color = (i) => colors[i % colors.length];
    const turned = (i) => (kind === "peak" && hard ? (i + tip) % 2 : tip);
    const rules = { w: [width(n), width(n - 1)], fill: [color(n), color(n + 1)] };
    if (hard) rules.h = [height(n), height(n - 1)];
    if (kind === "peak" && hard) rules.turn = [turned(n), 1 - turned(n)];
    const fixed = { w: width(n), h: height(n), fill: color(n), turn: turned(n) };
    const name = { peak: "המשולש", rect: "המלבן", ellipse: "האליפסה", rhombus: "המעוין" }[kind];
    const she = kind === "ellipse";
    return {
      sequence: range(n).map((i) => draw({ w: width(i), h: height(i), fill: color(i), turn: turned(i) })),
      ...mixed((v) => draw({ ...fixed, ...v }), rules),
      explain: `בכל צעד ${name} ${she ? "נעשית" : "נעשה"} ${grow ? (she ? "רחבה" : "רחב") : (she ? "צרה" : "צר")} יותר באותה מידה${hard ? `, ובאותו זמן ${grow ? (she ? "נמוכה" : "נמוך") : (she ? "גבוהה" : "גבוה")} יותר` : ", והגובה לא משתנה"}. הצבעים חוזרים במחזור של ${colors.length}: ${colorList(colors)}.${rules.turn ? " בנוסף, המשולש מתהפך בכל צעד." : ""}`,
    };
  }

  // Columns in a chart, each with a rule of its own.
  function columns(hard) {
    const n = hard ? 5 : 4;
    const spare = 5 - n;
    const up = int(1, 1 + spare);
    const down = int(6 - spare, 6);
    const [a, b] = pick([[2, 5], [1, 4], [5, 2], [6, 3], [3, 6], [4, 1]]);
    const rulesOf = [(i) => up + i, (i) => down - i, (i) => (i % 2 ? b : a)];
    if (hard) rulesOf.push((i) => Math.min(6, 1 + Math.floor(i / 2) * 2));
    const order = shuffle(range(rulesOf.length));
    const count = order.length;
    const s = int(0, count - 1);
    const dir = pick([1, -1]);
    const gap = hard ? 14 : 18;
    const color = pick([ORANGE, GREEN, BLUE, PURPLE]);
    const draw = ({ list, at }) => scene([
      ...order.map((rule, place) => {
        const h = list[rule] * 8.5;
        return { kind: "rect", x: 32 + (place - (count - 1) / 2) * gap, y: 58 - h / 2, w: gap - 4, h, fill: place === at ? color : WHITE };
      }),
    ]);
    const list = (i) => rulesOf.map((rule) => rule(i));
    const at = (i) => mod(s + dir * i, count);
    const broken = list(n).slice();
    const slip = int(0, 2);
    broken[slip] = list(n - 1)[slip];
    return {
      sequence: range(n).map((i) => draw({ list: list(i), at: at(i) })),
      ...mixed(draw, { list: [list(n), broken], at: [at(n), at(n - 1)] }),
      explain: `לכל עמודה יש חוק משלה: אחת עולה במדרגה בכל צעד, אחת יורדת במדרגה, ואחת קופצת בין שני גבהים${hard ? ". העמודה הרביעית עולה בשתי מדרגות, אבל רק בכל צעד שני" : ""}. במקביל, הצבע עובר בכל צעד לעמודה הסמוכה ${dir === 1 ? "מימין" : "משמאל"}, ומהקצה הוא חוזר לצד השני.`,
    };
  }

  // Squares that walk around a 3×3 board, and a middle square with its own colours.
  function board(hard) {
    const ring = [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [1, 2], [0, 2], [0, 1]];
    const n = 5;
    const da = pick([1, -1, 2, -2]);
    const db = pick([1, -1, 2, -2, 3, -3].filter((d) => d !== da));
    const a0 = int(0, 7);
    const b0 = int(0, 7);
    const A = (i) => mod(a0 + da * i, 8);
    const B = (i) => mod(b0 + db * i, 8);
    const middle = hard ? [WHITE, ...distinct(2, [GREEN, BLUE, YELLOW])] : [WHITE, pick([GREEN, BLUE, YELLOW])];
    const mid = (i) => middle[i % middle.length];
    const wrongA = mod(A(n) + pick([1, -1]), 8);
    const wrongB = mod(B(n) + pick([1, -1]), 8);
    if (hard && (range(n + 1).some((i) => A(i) === B(i)) || wrongA === B(n) || wrongB === A(n) || wrongA === wrongB)) return null;
    const draw = ({ a, b, c }) => scene([
      ...ring.map(([x, y], place) => ({ kind: "rect", x: 13 + x * 19, y: 13 + y * 19, w: 19, h: 19, fill: place === a ? BLACK : hard && place === b ? ORANGE : WHITE })),
      { kind: "rect", x: 32, y: 32, w: 19, h: 19, fill: c },
    ]);
    const move = (d) => `${steps(Math.abs(d), "משבצת אחת", "משבצות")} ${withClock(d)}`;
    const rules = { a: [A(n), wrongA], c: [mid(n), mid(n + 1)] };
    if (hard) rules.b = [B(n), wrongB];
    return {
      sequence: range(n).map((i) => draw({ a: A(i), b: B(i), c: mid(i) })),
      ...mixed((v) => draw({ b: B(n), ...v }), rules),
      explain: `המשבצת השחורה מתקדמת לאורך המסגרת ${move(da)} בכל צעד${hard ? `, והכתומה ${move(db)}` : ""}. המשבצת האמצעית מחליפה צבעים במחזור של ${middle.length}: ${colorList(middle)}.`,
    };
  }

  // A clock face with two hands that move at different speeds.
  function clock(hard) {
    const n = hard ? 4 : 5;
    const dirLong = pick([1, -1]);
    const stepLong = hard ? 1 : pick([1, 2, 3]);
    const stepShort = pick([1, -1, 2, -2, 3, -3].filter((d) => d !== dirLong * stepLong));
    const l0 = int(0, 11);
    const s0 = int(0, 11);
    const long = (i) => mod(l0 + dirLong * (hard ? (i * (i + 1)) / 2 : stepLong * i), 12);
    const short = (i) => mod(s0 + stepShort * i, 12);
    const wrongLong = hard ? mod(long(n) - dirLong, 12) : mod(long(n) + dirLong, 12);
    const wrongShort = mod(short(n) + pick([1, -1]), 12);
    if (range(n + 1).some((i) => long(i) === short(i)) || wrongLong === short(n) || wrongShort === long(n) || wrongLong === wrongShort) return null;
    const draw = ({ l, s }) => scene([
      { kind: "ellipse", w: 58, h: 58, fill: WHITE },
      ...range(12).map((i) => ({ kind: "ellipse", w: i % 3 ? 0.6 : 2.4, h: i % 3 ? 0.6 : 2.4, x: 32 + 24.5 * Math.sin((i * Math.PI) / 6), y: 32 - 24.5 * Math.cos((i * Math.PI) / 6), fill: BLACK })),
      { kind: "line", h: 20, w: 3, rotate: l * 30, fill: BLACK },
      { kind: "line", h: 12, w: 5, rotate: s * 30, fill: ORANGE },
    ]);
    const hours = (k) => (k === 1 ? "שעה אחת" : k === 2 ? "שעתיים" : `${k} שעות`);
    return {
      sequence: range(n).map((i) => draw({ l: long(i), s: short(i) })),
      ...mixed(draw, { l: [long(n), wrongLong], s: [short(n), wrongShort] }),
      explain: `כל מחוג זז לפי חוק משלו. השחור זז ${withClock(dirLong)}, ${hard ? "ובכל צעד בשעה אחת יותר: 1, 2, 3, ועכשיו 4" : `${hours(stepLong)} בכל צעד`}. הכתום זז ${withClock(stepShort)}, ${hours(Math.abs(stepShort))} בכל צעד.`,
    };
  }

  // Coloured arrows that turn.
  function arrows(hard) {
    const turns = hard ? pick([[135, -45], [90, 45], [-90, -45], [-135, 45], [90, 135]]) : [pick([90, -90, 45, -45, 135, -135])];
    const n = hard ? 6 : 5;
    const angles = [pick([0, 90, 180, 270])];
    for (let i = 0; i < n; i += 1) angles.push(mod(angles[i] + turns[i % turns.length], 360));
    const colors = distinct(3, BRIGHT);
    const sizes = [46, 46, 27, 27];
    const size = (i) => (hard ? sizes[i % 4] : 46);
    const draw = ({ angle, fill, big }) => scene([{ kind: "arrow", size: big, rotate: angle, fill }]);
    const slip = hard ? mod(angles[n - 1] + turns[n % 2], 360) : pick([mod(angles[n] + 180, 360), angles[n - 1]]);
    const rules = { angle: [angles[n], slip], fill: [colors[n % 3], colors[(n + pick([1, 2])) % 3]] };
    if (hard) rules.big = [size(n), size(n) === 46 ? 27 : 46];
    const turnText = (d) => `${Math.abs(d)} מעלות ${withClock(d)}`;
    return {
      sequence: range(n).map((i) => draw({ angle: angles[i], fill: colors[i % 3], big: size(i) })),
      ...mixed((v) => draw({ big: size(n), ...v }), rules),
      explain: `${hard ? `הסיבוב של החץ מתחלף: פעם ${turnText(turns[0])}, ופעם ${turnText(turns[1])}` : `החץ מסתובב בכל צעד ${turnText(turns[0])}`}. הצבעים חוזרים במחזור של שלושה: ${colorList(colors)}.${hard ? " גם הגודל חוזר על עצמו: שני חיצים גדולים, ואחריהם שני קטנים." : ""}`,
    };
  }

  // Four different shapes that change corners, with a colour that goes its own way.
  function corners(hard) {
    const spots = [[17, 17], [47, 17], [47, 47], [17, 47]];
    const kinds = distinct(4, ["circle", "square", "triangle", "star", "cross"]);
    const dir = pick([1, -1]);
    const colors = distinct(3, [BLACK, ORANGE, BLUE, GREEN]);
    const n = hard ? 5 : 4;
    const s = int(0, 3);
    const shift = (i) => mod(dir * i, 4);
    const at = (i) => (hard ? mod(s - dir * i, 4) : mod(s + dir * i, 4)); // the corner with the colour
    const draw = ({ turn, corner, fill }) => scene(spots.map(([x, y], spot) => ({ kind: kinds[mod(spot - turn, 4)], x, y, size: 25, fill: spot === corner ? fill : WHITE })));
    const rules = { turn: [shift(n), shift(n + 2)], fill: [colors[n % 3], colors[(n + 1) % 3]] };
    if (hard) rules.corner = [at(n), at(n + 1)];
    return {
      sequence: range(n).map((i) => draw({ turn: shift(i), corner: at(i), fill: colors[i % 3] })),
      ...mixed((v) => draw({ corner: hard ? at(n) : mod(s + v.turn, 4), ...v }), rules),
      explain: `בכל צעד ארבע הצורות עוברות לפינה הבאה ${withClock(dir)}. ${hard ? `הצבע זז בנפרד, פינה אחת ${withClock(-dir)}` : "הצבע נשאר תמיד על אותה צורה"}, והוא מתחלף במחזור של שלושה: ${colorList(colors)}.`,
    };
  }

  const EASY = {
    trail: () => trail(false),
    stretch: () => stretch(false),
    columns: () => columns(false),
    board: () => board(false),
    clock: () => clock(false),
    arrows: () => arrows(false),
    corners: () => corners(false),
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

  const HARD = {
    trail: () => trail(true),
    stretch: () => stretch(true),
    columns: () => columns(true),
    board: () => board(true),
    clock: () => clock(true),
    arrows: () => arrows(true),
    corners: () => corners(true),
    // A hook that is turned in one step and mirrored in the next.
    hook() {
      const d = pick([90, -90]);
      const n = pick([4, 5]);
      const colors = distinct(3, BRIGHT);
      const turn = ({ rotate, mirror }) => ({ rotate: mod(rotate + d, 360), mirror });
      const flip = ({ rotate, mirror }) => ({ rotate: mod(-rotate, 360), mirror: !mirror });
      const states = [{ rotate: pick([0, 90, 180, 270]), mirror: rand() < 0.5 }];
      for (let i = 0; i < n; i += 1) states.push(i % 2 ? flip(states[i]) : turn(states[i]));
      const draw = ({ state, fill }) => scene([{ kind: "hook", ...state, fill }]);
      const last = states[n - 1];
      return {
        sequence: range(n).map((i) => draw({ state: states[i], fill: colors[i % 3] })),
        ...mixed(draw, { state: [states[n], n % 2 ? flip(last) : turn(last)], fill: [colors[n % 3], colors[(n + 1) % 3]] }),
        explain: `שתי פעולות מתחלפות: בצעד אחד הצורה מסתובבת ברבע סיבוב ${withClock(d)}, ובצעד הבא היא מתהפכת מימין לשמאל כמו במראה. עכשיו תורו של ${n % 2 ? "הסיבוב" : "ההיפוך"}. הצבעים חוזרים במחזור של שלושה: ${colorList(colors)}.`,
      };
    },
    // Three shapes one inside the other; a new one enters from outside and pushes the rest inwards.
    layers() {
      const kinds = distinct(4, ["circle", "square", "diamond", "pentagon"]);
      const names = { ...KIND, diamond: "מעוין" };
      const color = pick([BLACK, ORANGE, BLUE]);
      const s = int(0, 2);
      const n = 5;
      const sizes = [60, 35, 15];
      const draw = ({ order, at }) => scene(order.map((kind, layer) => ({ kind: kind === "diamond" ? "square" : kind, rotate: kind === "diamond" ? 45 : 0, size: sizes[layer], fill: layer === at ? color : WHITE })));
      const order = (i) => [0, 1, 2].map((layer) => kinds[mod(i - layer, 4)]);
      const at = (i) => mod(s - i, 3);
      const [x, y, z] = order(n);
      return {
        sequence: range(n).map((i) => draw({ order: order(i), at: at(i) })),
        ...mixed(draw, { order: [order(n), [x, z, y]], at: [at(n), at(n + 1)] }),
        explain: `בכל צעד צורה חדשה עוטפת את הקודמות, וכל צורה נדחפת שכבה אחת פנימה. הצורות החיצוניות חוזרות במחזור של ארבע: ${kinds.map((kind) => names[kind]).join(", ")}. הצבע נע הפוך, שכבה אחת החוצה בכל צעד, ומהשכבה החיצונית הוא חוזר לפנימית.`,
      };
    },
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
  };

  // The same idea as in `mixed`, for families that list their wrong options one by one: when two of them break
  // different rules, the third option breaks both.
  function crossed(answer, wrong) {
    const broken = wrong.map((option) => Object.keys(option).filter((key) => canon(option[key]) !== canon(answer[key])));
    for (let i = 0; i < wrong.length; i += 1) {
      for (let j = i + 1; j < wrong.length; j += 1) {
        const [a, b] = [broken[i], broken[j]];
        if (a.length !== 1 || b.length !== 1 || a[0] === b[0] || answer.kind === "scene") continue;
        return [wrong[i], wrong[j], { ...wrong[i], [b[0]]: wrong[j][b[0]] }];
      }
    }
    return wrong;
  }

  const TARGET = 72;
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
      const all = [q.answer, ...crossed(q.answer, q.wrong)];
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

// More rounds for the bank in irrigation.js. The answers come from the same runStation and stationNeed.
(function buildIrrigationBank() {
  const rand = makeSeededRandom(20261225);
  const PLANTS = Object.keys(STATION_PLANTS);
  const int = (lo, hi) => lo + Math.floor(rand() * (hi - lo + 1));
  const pick = (list) => list[Math.floor(rand() * list.length)];
  const extrasOf = (hard) => pick(hard ? [[], ["מזון"], ["תרסיס"], ["מזון", "תרסיס"]] : [[], [], ["מזון"], ["תרסיס"]]);
  const limit = STATION_RULES.remindBelow;

  // Four different numbers from small to large: the answer, the likely mistakes, and then its neighbours.
  function options(answer, mistakes) {
    const near = [2, -2, 4, -4, 6, 8].map((step) => answer + step);
    const list = [...new Set([answer, ...mistakes, ...near])].filter((x) => Number.isInteger(x) && x >= 0);
    return list.slice(0, 4).sort((a, b) => a - b);
  }

  function round(hard) {
    const station = { plant: pick(PLANTS), pots: int(5, hard ? 20 : 14), hot: rand() < (hard ? 0.5 : 0.25), extras: extrasOf(hard), soil: int(1, 6) };
    const need = stationNeed(station).cups;
    // Hard rounds end close to a limit: the tank is just enough, or just too small.
    station.water = hard ? need + pick([-2, -1, 0, 4, limit - 1, limit, limit + 1, limit + 8]) : 5 * int(4, 12);
    ["fert", "shield"].forEach((tank, i) => {
      const wanted = station.extras.includes(["מזון", "תרסיס"][i]);
      station[tank] = rand() < (wanted ? 0.2 : hard ? 0.6 : 0.3) ? 0 : int(1, 3);
    });
    if (rand() < 0.25) station.soil = int(7, hard ? 8 : 10);
    return station.water > 0 && station.water <= STATION_TANK ? station : null;
  }

  // A round that has everything it needs, with at least `spare` cups left.
  function cleanRound(hard, spare = 0) {
    const station = round(hard);
    if (!station) return null;
    const ready = { ...station, soil: int(1, 6), fert: int(1, 3), shield: int(1, 3) };
    return runStation(ready).left >= spare && ["הושלם", "תזכורת"].includes(runStation(ready).state) ? ready : null;
  }

  const makers = {
    run(hard) {
      const station = round(hard);
      if (!station) return null;
      const q = stationRun(hard ? "hard" : "easy", station);
      return { ...q, tag: q.answer };
    },
    need(hard) {
      const station = cleanRound(hard);
      if (!station) return null;
      const { cups, why } = stationNeed(station);
      const base = station.pots * STATION_PLANTS[station.plant];
      return { station, prompt: "כמה כוסות מים ייקח הסבב הזה?", answer: cups, choices: options(cups, [base, base + station.extras.length * 5, cups + 5]), explain: why };
    },
    left(hard) {
      const station = cleanRound(hard);
      if (!station) return null;
      const { cups, why } = stationNeed(station);
      const left = station.water - cups;
      return { station, prompt: "כמה כוסות מים יישארו במכל אחרי הסבב?", answer: left, choices: options(left, [cups, left + 5, left + station.pots]), explain: `${why} במכל יש ${station.water}, ונשארות ${station.water} − ${cups} = ${left}.` };
    },
    most(hard) {
      const station = cleanRound(hard);
      if (!station) return null;
      const { each } = stationNeed(station);
      const mix = station.extras.length * 5;
      const forPots = station.water - mix;
      const answer = Math.floor(forPots / each);
      if (each === 1 || answer < 4) return null;
      const spare = forPots - answer * each;
      const start = mix ? `${mix} כוסות הולכות לערבוב התוספות, ולעציצים נשארות ${station.water} − ${mix} = ${forPots}.` : `כל ${station.water} הכוסות הולכות לעציצים.`;
      return {
        station: { ...station, pots: null },
        prompt: "מספר העציצים עוד לא נקבע. כמה עציצים לכל היותר אפשר להשקות בלי להגיע ל„המתנה”?",
        answer,
        choices: options(answer, [Math.floor(station.water / each), answer + 1, answer - 1]),
        explain: `${start} כל עציץ מקבל ${each}. ${answer} עציצים לוקחים ${answer} × ${each} = ${answer * each}, ${spare ? `ומה שנשאר לא מספיק לעוד עציץ` : "וזה בדיוק מה שיש"}.`,
      };
    },
    fill(hard) {
      const station = cleanRound(hard);
      if (!station) return null;
      const { cups, why } = stationNeed(station);
      const water = cups - int(2, 9);
      const answer = cups + limit - water;
      if (water < 1 || cups + limit > STATION_TANK) return null;
      return {
        station: { ...station, water },
        prompt: "כמה כוסות לכל הפחות צריך להוסיף למכל המים כדי שהלוח יציג „הושלם”?",
        answer,
        choices: options(answer, [cups - water, answer - 1, limit]),
        explain: `${why} בסוף צריכות להישאר ${limit} כוסות, ולכן דרושות במכל ${cups} + ${limit} = ${cups + limit}. יש בו ${water}, וחסרות ${cups + limit} − ${water} = ${answer}.`,
      };
    },
    second(hard) {
      const station = cleanRound(hard);
      if (!station) return null;
      const next = { plant: pick(PLANTS), pots: int(4, 14), hot: station.hot };
      const first = stationNeed(station);
      const water = first.cups + stationNeed(next).cups + pick([-3, -1, 0, 6, limit - 1, limit, limit + 5]);
      if (water > STATION_TANK || water < first.cups) return null;
      const left = water - first.cups;
      const result = runStation({ ...next, soil: 1, water: left });
      const need = stationNeed(next);
      const end = result.state === "המתנה" ? "זה לא מספיק, ולכן הלוח מציג המתנה."
        : `בסוף נשארות ${left} − ${need.cups} = ${result.left}, ${result.left < limit ? `פחות מ־${limit}, ולכן הלוח מציג תזכורת.` : `ותזכורת מופיעה רק מתחת ל־${limit}. לכן הלוח מציג הושלם.`}`;
      return {
        station: { ...station, water },
        prompt: `אחרי הסבב הזה מגיע מיד סבב של ${next.pots} עציצי ${next.plant}, בלי תוספות, באותו מזג אוויר ובאדמה יבשה. מה יציג הלוח בסבב השני?`,
        answer: result.state,
        choices: STATION_STATES,
        explain: `בסבב הראשון: ${first.why} במכל נשארות ${water} − ${first.cups} = ${left}. בסבב השני: ${need.why} ${end}`,
        tag: result.state,
      };
    },
  };

  const PLAN = {
    easy: { run: 14, need: 6, left: 6 },
    hard: { run: 24, need: 4, left: 4, most: 5, fill: 5, second: 6 },
  };
  Object.entries(PLAN).forEach(([level, plan]) => {
    Object.entries(plan).forEach(([kind, target]) => {
      const keys = new Set(QUESTIONS.nabiya.map((question) => question.key));
      const tags = {};
      const perTag = Math.ceil(target / (kind === "second" ? 3 : 4));
      let made = 0;
      for (let i = 0; i < 8000 && made < target; i += 1) {
        const draft = makers[kind](level === "hard");
        if (!draft) continue;
        const { tag, ...q } = draft;
        if (tag && (tags[tag] || 0) >= perTag) continue;
        const question = { level, kind, key: `watering:${kind}:${q.prompt}:${JSON.stringify(q.station)}`, ...q, answer: String(q.answer), choices: q.choices.map(String) };
        if (question.choices.length !== 4 || keys.has(question.key)) continue;
        keys.add(question.key);
        if (tag) tags[tag] = (tags[tag] || 0) + 1;
        made += 1;
        QUESTIONS.nabiya.push(question);
      }
    });
  });
}());
