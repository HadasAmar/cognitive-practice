// Drawings the sample exam needs (cube nets, shape matrices, the diagram's shapes) and the irrigation tank's words.
// Public; the practice code gets them too (SHARED in tools/practice.js).

const STATION_TANK = 60;
function cupsText(count) {
  return count === 1 ? "כוס אחת" : `${count} כוסות`;
}

function extrasText(extras) {
  return extras.length ? extras.join(" ו") : "בלי";
}

const V3 = {
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  eq: (a, b) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2],
  neg: (a) => [-a[0], -a[1], -a[2]],
};

const VIEW_NORMALS = [[0, 0, 1], [1, 0, 0], [0, 1, 0]];

// The four in-face directions of a visible face, in a fixed cyclic order.
function inFaceDirs(n) {
  const start = n[2] !== 0 ? [0, 1, 0] : [0, 0, 1];
  const dirs = [start];
  for (let i = 1; i < 4; i += 1) dirs.push(V3.cross(n, dirs[i - 1]));
  return dirs;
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
  // Seen from the front corner: +x is on the left and +y on the right. The other way round draws a mirror image.
  const P = ([x, y, z]) => [(y - x) * S * 0.866, (x + y) * S * 0.5 - z * S];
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

const FLOW_SHAPE_NAMES = {
  circle: "עיגול", square: "ריבוע", triangle: "משולש", diamond: "מעוין", star: "כוכב", plus: "פלוס", ring: "טבעת",
};
