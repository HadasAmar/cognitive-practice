// Nets and finished drawings of complex polyhedra (no cubes, no square faces).
// Run: node tools/build-solids.js
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const OUT = path.join(ROOT, "assets", "solids");
const PHI = (1 + Math.sqrt(5)) / 2;

function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function scale(a, s) { return [a[0] * s, a[1] * s, a[2] * s]; }
function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function cross(a, b) {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}
function len(a) { return Math.hypot(a[0], a[1], a[2]); }
function norm(a) {
  const l = len(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
}
function centroid(pts) {
  const s = pts.reduce((a, p) => add(a, p), [0, 0, 0]);
  return scale(s, 1 / pts.length);
}

function makeRand(seed) {
  let state = seed | 0;
  return function rand() {
    state = (state + 0x6d2b79f5) | 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffle(list, rand) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function ring(n, z, radius, twist = 0) {
  const pts = [];
  for (let i = 0; i < n; i += 1) {
    const a = (2 * Math.PI * i) / n + twist;
    pts.push([Math.cos(a) * radius, Math.sin(a) * radius, z]);
  }
  return pts;
}

function pyramid(n, height, radius = 1, apexOffset = [0, 0]) {
  return ring(n, 0, radius).concat([[apexOffset[0], apexOffset[1], height]]);
}
function bipyramid(n, height, radius = 1) {
  return ring(n, 0, radius).concat([[0, 0, height], [0, 0, -height]]);
}
function antiprism(n, height, radius = 1) {
  return ring(n, -height / 2, radius).concat(ring(n, height / 2, radius, Math.PI / n));
}
function tetraVerts() {
  return [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]];
}
function octaVerts() {
  return [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
}
function icosaVerts(zScale = 1) {
  const t = PHI;
  const raw = [
    [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
    [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
    [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1],
  ];
  return raw.map(([x, y, z]) => [x, y, z * zScale]);
}
function dodecaVerts(zScale = 1) {
  const t = PHI;
  const verts = [];
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) verts.push([x, y, z * zScale]);
  for (const y of [-1 / t, 1 / t]) for (const z of [-t, t]) verts.push([0, y, z * zScale]);
  for (const z of [-1 / t, 1 / t]) for (const x of [-t, t]) verts.push([x, 0, z * zScale]);
  for (const x of [-1 / t, 1 / t]) for (const y of [-t, t]) verts.push([x, y, 0]);
  return verts;
}
function truncatedTetra() {
  const base = tetraVerts();
  const verts = [];
  for (let i = 0; i < base.length; i += 1) {
    for (let j = i + 1; j < base.length; j += 1) {
      verts.push(scale(add(scale(base[i], 2), base[j]), 1 / 3));
      verts.push(scale(add(base[i], scale(base[j], 2)), 1 / 3));
    }
  }
  return verts;
}
function triakisTetra() {
  const base = tetraVerts();
  const center = centroid(base);
  const combos = [[0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3]];
  const extra = combos.map((ids) => {
    const c = centroid(ids.map((i) => base[i]));
    const n = norm(sub(c, center));
    return add(c, scale(n, 0.95));
  });
  return base.concat(extra);
}
function gyroPentPyramid() {
  const n = 5;
  const h = 0.72;
  return ring(n, 0, 1).concat(ring(n, h, 1, Math.PI / n), [[0.08, -0.04, h + 1.05]]);
}

function hullFaces(vertices) {
  const n = vertices.length;
  const eps = 1e-6;
  const planes = [];
  for (let i = 0; i < n; i += 1) {
    for (let j = i + 1; j < n; j += 1) {
      for (let k = j + 1; k < n; k += 1) {
        let normal = cross(sub(vertices[j], vertices[i]), sub(vertices[k], vertices[i]));
        if (len(normal) < 1e-8) continue;
        normal = norm(normal);
        let sign = 0;
        let ok = true;
        for (let t = 0; t < n; t += 1) {
          if (t === i || t === j || t === k) continue;
          const d = dot(normal, sub(vertices[t], vertices[i]));
          if (Math.abs(d) <= eps) continue;
          const s = Math.sign(d);
          if (sign === 0) sign = s;
          else if (s !== sign) { ok = false; break; }
        }
        if (!ok || sign === 0) continue;
        if (sign > 0) normal = scale(normal, -1);
        const plane = dot(normal, vertices[i]);
        let group = planes.find((item) => dot(item.normal, normal) > 1 - 1e-5 && Math.abs(item.plane - plane) < 1e-5);
        if (!group) {
          group = { normal, plane, ids: new Set() };
          planes.push(group);
        }
        group.ids.add(i);
        group.ids.add(j);
        group.ids.add(k);
      }
    }
  }
  return planes.map((group) => {
    const ids = [...group.ids];
    const c = centroid(ids.map((id) => vertices[id]));
    let tangent = cross(group.normal, Math.abs(group.normal[1]) < 0.85 ? [0, 1, 0] : [1, 0, 0]);
    tangent = norm(tangent);
    const bitangent = cross(group.normal, tangent);
    const ordered = ids.map((id) => {
      const d = sub(vertices[id], c);
      return { id, ang: Math.atan2(dot(d, bitangent), dot(d, tangent)) };
    }).sort((a, b) => a.ang - b.ang).map((item) => item.id);
    const newell = [0, 0, 0];
    for (let i = 0; i < ordered.length; i += 1) {
      const p = vertices[ordered[i]];
      const q = vertices[ordered[(i + 1) % ordered.length]];
      newell[0] += (p[1] - q[1]) * (p[2] + q[2]);
      newell[1] += (p[2] - q[2]) * (p[0] + q[0]);
      newell[2] += (p[0] - q[0]) * (p[1] + q[1]);
    }
    if (dot(newell, group.normal) < 0) ordered.reverse();
    return ordered;
  }).filter((face) => face.length >= 3);
}

function assertClosed(faces) {
  const count = new Map();
  faces.forEach((face) => {
    face.forEach((v, i) => {
      const w = face[(i + 1) % face.length];
      const key = v < w ? `${v}:${w}` : `${w}:${v}`;
      count.set(key, (count.get(key) || 0) + 1);
    });
  });
  for (const value of count.values()) if (value !== 2) return false;
  return true;
}

function faceFrame(vertices, face) {
  const origin = vertices[face[0]];
  const x = norm(sub(vertices[face[1]], origin));
  const normal = norm(cross(x, sub(vertices[face[2]], origin)));
  const y = cross(normal, x);
  return { origin, x, y };
}
function toLocal(frame, p) {
  const d = sub(p, frame.origin);
  return [dot(d, frame.x), dot(d, frame.y)];
}
function align(points, srcA, srcB, dstA, dstB) {
  const s = [srcB[0] - srcA[0], srcB[1] - srcA[1]];
  const d = [dstB[0] - dstA[0], dstB[1] - dstA[1]];
  const ang = Math.atan2(d[1], d[0]) - Math.atan2(s[1], s[0]);
  const c = Math.cos(ang);
  const si = Math.sin(ang);
  return points.map((p) => {
    const x = p[0] - srcA[0];
    const y = p[1] - srcA[1];
    return [dstA[0] + c * x - si * y, dstA[1] + si * x + c * y];
  });
}
function reflect(points, a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len2 = dx * dx + dy * dy || 1;
  return points.map((p) => {
    const t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / len2;
    const proj = [a[0] + t * dx, a[1] + t * dy];
    return [2 * proj[0] - p[0], 2 * proj[1] - p[1]];
  });
}
function side(a, b, p) {
  return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
}
function pointInPoly(p, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i, i += 1) {
    const a = poly[i];
    const b = poly[j];
    const hit = ((a[1] > p[1]) !== (b[1] > p[1]))
      && (p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / ((b[1] - a[1]) || 1e-12) + a[0]);
    if (hit) inside = !inside;
  }
  return inside;
}
function properCross(p, q, r, s) {
  const d1 = side(r, s, p);
  const d2 = side(r, s, q);
  const d3 = side(p, q, r);
  const d4 = side(p, q, s);
  const eps = 1e-7;
  return ((d1 > eps && d2 < -eps) || (d1 < -eps && d2 > eps))
    && ((d3 > eps && d4 < -eps) || (d3 < -eps && d4 > eps));
}
function sameSegment(a, b, c, d) {
  const close = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-5;
  return (close(a, c) && close(b, d)) || (close(a, d) && close(b, c));
}
function average2(poly) {
  const s = poly.reduce((a, p) => [a[0] + p[0], a[1] + p[1]], [0, 0]);
  return [s[0] / poly.length, s[1] / poly.length];
}
function interiorSamples(poly) {
  const c = average2(poly);
  const samples = [c];
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length];
    const mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    samples.push([c[0] * 0.42 + p[0] * 0.58, c[1] * 0.42 + p[1] * 0.58]);
    samples.push([c[0] * 0.28 + mid[0] * 0.72, c[1] * 0.28 + mid[1] * 0.72]);
  });
  return samples;
}
function polysOverlap(a, b) {
  for (let i = 0; i < a.length; i += 1) {
    const a1 = a[i];
    const a2 = a[(i + 1) % a.length];
    for (let j = 0; j < b.length; j += 1) {
      const b1 = b[j];
      const b2 = b[(j + 1) % b.length];
      if (sameSegment(a1, a2, b1, b2)) continue;
      if (properCross(a1, a2, b1, b2)) return true;
    }
  }
  if (interiorSamples(a).some((p) => pointInPoly(p, b))) return true;
  if (interiorSamples(b).some((p) => pointInPoly(p, a))) return true;
  return false;
}

function unfold(vertices, faces, rand) {
  const locals = faces.map((face) => {
    const frame = faceFrame(vertices, face);
    return face.map((id) => toLocal(frame, vertices[id]));
  });
  const neighbors = faces.map(() => []);
  const edgeMap = new Map();
  faces.forEach((face, fi) => {
    face.forEach((v, i) => {
      const w = face[(i + 1) % face.length];
      const key = v < w ? `${v}:${w}` : `${w}:${v}`;
      if (!edgeMap.has(key)) edgeMap.set(key, []);
      edgeMap.get(key).push(fi);
    });
  });
  for (const [key, pair] of edgeMap) {
    if (pair.length !== 2) return null;
    const [a, b] = key.split(":").map(Number);
    neighbors[pair[0]].push({ face: pair[1], edge: [a, b] });
    neighbors[pair[1]].push({ face: pair[0], edge: [a, b] });
  }

  function placeChild(parent, poly, link) {
    const child = faces[link.face];
    const local = locals[link.face];
    const iA = child.indexOf(link.edge[0]);
    const iB = child.indexOf(link.edge[1]);
    const pA = poly[faces[parent].indexOf(link.edge[0])];
    const pB = poly[faces[parent].indexOf(link.edge[1])];
    let mapped = align(local, local[iA], local[iB], pA, pB);
    const childMid = average2(mapped);
    const parentMid = average2(poly);
    if (side(pA, pB, childMid) * side(pA, pB, parentMid) > 0) mapped = reflect(mapped, pA, pB);
    return mapped;
  }

  const roots = faces.map((_, index) => index).sort((a, b) => faces[b].length - faces[a].length);
  let best = null;
  for (const root of roots) {
    const placed = new Map([[root, locals[root].map((p) => p.slice())]]);
    let nodes = 0;
    const walk = () => {
      if (placed.size === faces.length) return true;
      if (nodes++ > 6000) return false;
      const options = [];
      for (const [parent, poly] of placed) {
        for (const link of neighbors[parent]) {
          if (placed.has(link.face)) continue;
          const mapped = placeChild(parent, poly, link);
          let hit = false;
          for (const other of placed.values()) {
            if (polysOverlap(mapped, other)) { hit = true; break; }
          }
          if (hit) continue;
          const c = average2(mapped);
          options.push({ face: link.face, mapped, c });
        }
      }
      const seen = new Set();
      const unique = [];
      options.sort((a, b) => (a.c[0] ** 2 + a.c[1] ** 2) - (b.c[0] ** 2 + b.c[1] ** 2));
      for (const option of options) {
        if (seen.has(option.face)) continue;
        seen.add(option.face);
        unique.push(option);
      }
      for (const option of unique) {
        placed.set(option.face, option.mapped);
        if (walk()) return true;
        placed.delete(option.face);
      }
      return false;
    };
    if (!walk()) continue;
    const all = [...placed.values()].flat();
    const w = Math.max(...all.map((p) => p[0])) - Math.min(...all.map((p) => p[0]));
    const h = Math.max(...all.map((p) => p[1])) - Math.min(...all.map((p) => p[1]));
    const aspect = Math.max(w, h) / Math.max(1e-6, Math.min(w, h));
    const score = Math.max(w, h) * (aspect > 3 ? aspect : 1);
    if (!best || score < best.score) best = { score, polys: faces.map((_, i) => placed.get(i).map((p) => p.slice())) };
    if (aspect < 2.6) break;
  }
  return best && best.polys;
}

const TINT = { 3: "#f4efe6", 5: "#f1e0d2", 6: "#e3eee6", 7: "#e7e1f1", 8: "#f3e7c8" };
function faceTint(sides) { return TINT[sides] || "#efeae2"; }
function mix(hex, toward, t) {
  const n = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const a = n(hex);
  const b = n(toward);
  return `#${a.map((v, i) => Math.round(v * (1 - t) + b[i] * t).toString(16).padStart(2, "0")).join("")}`;
}

function netSvg(polys) {
  const all = polys.flat();
  const minX = Math.min(...all.map((p) => p[0]));
  const minY = Math.min(...all.map((p) => p[1]));
  const maxX = Math.max(...all.map((p) => p[0]));
  const maxY = Math.max(...all.map((p) => p[1]));
  const span = Math.max(maxX - minX, maxY - minY) || 1;
  const target = 520;
  const s = target / span;
  const pad = 18;
  const map = (p) => [(p[0] - minX) * s + pad, (p[1] - minY) * s + pad];
  const w = (maxX - minX) * s + pad * 2;
  const h = (maxY - minY) * s + pad * 2;
  const fills = polys.map((poly) => {
    const pts = poly.map(map).map((p) => p.join(",")).join(" ");
    return `<polygon points="${pts}" fill="${faceTint(poly.length)}" stroke="none"/>`;
  }).join("");
  const edges = new Set();
  const lines = [];
  polys.forEach((poly) => {
    const pts = poly.map(map);
    for (let i = 0; i < pts.length; i += 1) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      const key = [a, b].map((p) => p.map((v) => Math.round(v)).join(":")).sort().join("|");
      if (edges.has(key)) continue;
      edges.add(key);
      lines.push(`<line x1="${a[0].toFixed(2)}" y1="${a[1].toFixed(2)}" x2="${b[0].toFixed(2)}" y2="${b[1].toFixed(2)}" stroke="#1c1b19" stroke-width="3" stroke-linecap="square"/>`);
    }
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w.toFixed(1)}" height="${h.toFixed(1)}" viewBox="0 0 ${w.toFixed(1)} ${h.toFixed(1)}" role="img"><rect width="100%" height="100%" fill="#f7f3ec"/>${fills}${lines.join("")}</svg>`;
}

function orient(v, yaw, tilt) {
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  let x = cy * v[0] - sy * v[1];
  let y = sy * v[0] + cy * v[1];
  let z = v[2];
  const ct = Math.cos(tilt);
  const st = Math.sin(tilt);
  const y2 = y * ct + z * st;
  const z2 = -y * st + z * ct;
  return [x, y2, z2];
}

// One view of the solid: the faces that are seen, back to front. tilt > 0 looks from above, tilt < 0 from below.
function solidView(vertices, faces, yaw, tilt) {
  const center = centroid(vertices);
  const shifted = vertices.map((v) => sub(v, center));
  const radius = Math.max(...shifted.map((v) => len(v))) || 1;
  const model = shifted.map((v) => scale(v, 1 / radius));
  const light = norm([0.25, 1, 0.45]);
  const prepared = faces.map((face) => {
    const pts3 = face.map((id) => orient(model[id], yaw, tilt));
    const n = norm(cross(sub(pts3[1], pts3[0]), sub(pts3[2], pts3[0])));
    const c = centroid(pts3);
    return { pts3, n, depth: c[1], sides: face.length, front: n[1] > 0.05 };
  });
  prepared.sort((a, b) => a.depth - b.depth);
  const projected = prepared.map((face) => ({
    ...face,
    pts: face.pts3.map((p) => [p[0] * 118, -p[2] * 118]),
    shade: Math.max(0.18, Math.min(1, 0.28 + 0.78 * Math.max(0, dot(face.n, light)))),
  }));
  const all = projected.flatMap((face) => face.pts);
  const minX = Math.min(...all.map((p) => p[0]));
  const minY = Math.min(...all.map((p) => p[1]));
  return {
    faces: projected.filter((face) => face.front),
    minX,
    minY,
    w: Math.max(...all.map((p) => p[0])) - minX,
    h: Math.max(...all.map((p) => p[1])) - minY,
  };
}

// Both views side by side: from above on the right (read first), from below on the left.
function solidSvg(vertices, faces, yaw) {
  const views = [solidView(vertices, faces, yaw + 0.6, -0.92), solidView(vertices, faces, yaw, 0.92)];
  const pad = 16;
  const gap = 36;
  const boxW = Math.max(...views.map((view) => view.w));
  const boxH = Math.max(...views.map((view) => view.h));
  const w = boxW * 2 + gap + pad * 2;
  const h = boxH + pad * 2;
  const polygons = views.map((view, i) => {
    const dx = pad + i * (boxW + gap) + (boxW - view.w) / 2 - view.minX;
    const dy = pad + (boxH - view.h) / 2 - view.minY;
    return view.faces.map((face) => {
      const pts = face.pts.map((p) => `${(p[0] + dx).toFixed(2)},${(p[1] + dy).toFixed(2)}`).join(" ");
      const fill = mix(faceTint(face.sides), "#8d6b58", 1 - face.shade);
      return `<polygon points="${pts}" fill="${fill}" stroke="#1c1b19" stroke-width="2.4" stroke-linejoin="round"/>`;
    }).join("");
  }).join("");
  const divider = `<line x1="${(w / 2).toFixed(1)}" y1="${pad}" x2="${(w / 2).toFixed(1)}" y2="${(h - pad).toFixed(1)}" stroke="#c9bda8" stroke-width="2" stroke-dasharray="6 7"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w.toFixed(1)}" height="${h.toFixed(1)}" viewBox="0 0 ${w.toFixed(1)} ${h.toFixed(1)}" role="img"><rect width="100%" height="100%" fill="#f7f3ec"/>${divider}${polygons}</svg>`;
}

const FACE_ONE = { 3: "משולש", 5: "מחומש", 6: "משושה", 7: "משובע", 8: "מתומן" };
const FACE_MANY = { 3: "משולשים", 5: "מחומשים", 6: "משושים", 7: "משובעים", 8: "מתומנים" };
function countPhrase(n, sides) {
  const words = [0, "אחד", "שני", "שלושה", "ארבעה", "חמישה", "שישה", "שבעה", "שמונה", "תשעה", "עשרה", "אחד־עשר", "שנים־עשר", "שלושה־עשר", "ארבעה־עשר", "חמישה־עשר", "שישה־עשר", "שבעה־עשר", "שמונה־עשר", "תשעה־עשר", "עשרים"];
  const one = FACE_ONE[sides] || `מצולע עם ${sides} צלעות`;
  const many = FACE_MANY[sides] || `מצולעים עם ${sides} צלעות`;
  if (n === 1) return `${one} ${words[1]}`;
  if (n < words.length) return `${words[n]} ${many}`;
  return `${n} ${many}`;
}
function describe(faces) {
  const tally = new Map();
  faces.forEach((face) => tally.set(face.length, (tally.get(face.length) || 0) + 1));
  return [...tally.entries()].sort((a, b) => b[0] - a[0]).map(([sides, n]) => countPhrase(n, sides)).join(" ו");
}

function buildShape(spec, rand) {
  const vertices = spec.verts();
  const faces = hullFaces(vertices);
  const tally = {};
  faces.forEach((face) => { tally[face.length] = (tally[face.length] || 0) + 1; });
  if (!faces.length) {
    console.error("no faces", spec.id);
    return null;
  }
  if (faces.some((face) => face.length === 4)) {
    console.error("quad", spec.id, JSON.stringify(tally), "closed", assertClosed(faces));
    return null;
  }
  if (!assertClosed(faces)) {
    console.error("open", spec.id, JSON.stringify(tally), "n", faces.length);
    return null;
  }
  const polys = unfold(vertices, faces, rand);
  if (!polys) {
    console.error("unfold", spec.id, JSON.stringify(tally));
    return null;
  }
  return { ...spec, vertices, faces, polys, about: describe(faces) };
}

function catalog() {
  return [
    { id: "pyr5", level: "easy", family: "pyr5", title: "פירמידה מחומשת", verts: () => pyramid(5, 1.25) },
    { id: "pyr5-flat", level: "easy", family: "pyr5", title: "פירמידה מחומשת נמוכה", verts: () => pyramid(5, 0.62) },
    { id: "pyr6", level: "easy", family: "pyr6", title: "פירמידה משושה", verts: () => pyramid(6, 1.2) },
    { id: "pyr6-flat", level: "easy", family: "pyr6", title: "פירמידה משושה נמוכה", verts: () => pyramid(6, 0.58) },
    { id: "pyr7", level: "easy", family: "pyr7", title: "פירמידה משובעת", verts: () => pyramid(7, 1.15) },
    { id: "bipy3", level: "easy", family: "bipy3", title: "דו־פירמידה משולשת", verts: () => bipyramid(3, 1.25) },
    { id: "bipy5", level: "easy", family: "bipy5", title: "דו־פירמידה מחומשת", verts: () => bipyramid(5, 1.2) },
    { id: "octa", level: "easy", family: "octa", title: "תמניון", verts: octaVerts },
    { id: "anti5", level: "hard", family: "anti5", title: "אנטי־מנסרה מחומשת", verts: () => antiprism(5, 0.85) },
    { id: "anti5-tall", level: "hard", family: "anti5", title: "אנטי־מנסרה מחומשת גבוהה", verts: () => antiprism(5, 1.45) },
    { id: "anti6", level: "hard", family: "anti6", title: "אנטי־מנסרה משושה", verts: () => antiprism(6, 0.8) },
    { id: "bipy6", level: "hard", family: "bipy6", title: "דו־פירמידה משושה", verts: () => bipyramid(6, 1.15) },
    { id: "bipy7", level: "hard", family: "bipy7", title: "דו־פירמידה משובעת", verts: () => bipyramid(7, 1.05) },
    { id: "ico", level: "hard", family: "ico", title: "עשרימון", verts: () => icosaVerts(1) },
    { id: "ico-tall", level: "hard", family: "ico", title: "עשרימון מוארך", verts: () => icosaVerts(1.65) },
    { id: "dod", level: "hard", family: "dod", title: "תריסרון", verts: () => dodecaVerts(1) },
    { id: "dod-tall", level: "hard", family: "dod", title: "תריסרון מוארך", verts: () => dodecaVerts(1.55) },
    { id: "trunc", level: "hard", family: "trunc", title: "ארבעון קטום", verts: truncatedTetra },
    { id: "triakis", level: "hard", family: "triakis", title: "ארבעון מחודד", verts: triakisTetra },
    { id: "gyro", level: "hard", family: "gyro", title: "פירמידה מחומשת מלופפת", verts: gyroPentPyramid },
    { id: "skew", level: "hard", family: "skew", title: "פירמידה מחומשת עקומה", verts: () => pyramid(5, 1.35, 1, [0.42, -0.18]) },
    { id: "anti6-tall", level: "hard", family: "anti6", title: "אנטי־מנסרה משושה גבוהה", verts: () => antiprism(6, 1.5) },
    { id: "anti7", level: "hard", family: "anti7", title: "אנטי־מנסרה משובעת", verts: () => antiprism(7, 0.8) },
    { id: "bipy6-flat", level: "hard", family: "bipy6", title: "דו־פירמידה משושה נמוכה", verts: () => bipyramid(6, 0.6) },
    { id: "bipy8", level: "hard", family: "bipy8", title: "דו־פירמידה מתומנת", verts: () => bipyramid(8, 1.1) },
    { id: "ico-flat", level: "hard", family: "ico", title: "עשרימון שטוח", verts: () => icosaVerts(0.6) },
  ];
}

function similarity(a, b) {
  const facePenalty = Math.abs(a.faces.length - b.faces.length);
  const twin = a.family === b.family ? -4 : 0;
  return facePenalty + twin;
}

function main() {
  const rand = makeRand(20261222);
  const built = [];
  for (const spec of catalog()) {
    const shape = buildShape(spec, rand);
    if (!shape) {
      console.error("failed", spec.id);
      continue;
    }
    if (shape.faces.some((face) => face.length === 4)) {
      console.error("quad", spec.id);
      continue;
    }
    built.push(shape);
    const tally = {};
    shape.faces.forEach((face) => { tally[face.length] = (tally[face.length] || 0) + 1; });
    console.log(`${shape.id} [${shape.level}] faces ${shape.faces.length} ${JSON.stringify(tally)}, ${shape.about}`);
  }
  const easy = built.filter((shape) => shape.level === "easy");
  const hard = built.filter((shape) => shape.level === "hard");
  if (easy.length < 6 || hard.length < 8) throw new Error(`not enough shapes easy=${easy.length} hard=${hard.length}`);

  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  const questions = [];
  [["easy", easy, 16], ["hard", hard, 36]].forEach(([level, pool, count]) => {
    let made = 0;
    let salt = 0;
    while (made < count) {
      const target = pool[made % pool.length];
      const ranked = pool.filter((shape) => shape.id !== target.id)
        .sort((a, b) => similarity(target, a) - similarity(target, b) || a.id.localeCompare(b.id));
      const start = salt % ranked.length;
      const distractors = [0, 1, 2].map((step) => ranked[(start + step) % ranked.length]);
      salt += 1;
      if (new Set(distractors.map((shape) => shape.id)).size < 3) continue;
      const answer = Math.floor(rand() * 4);
      const options = distractors.slice();
      options.splice(answer, 0, target);
      const id = `${level === "easy" ? "e" : "h"}${String(made + 1).padStart(2, "0")}`;
      const yaw = 0.35 + rand() * 1.4;
      const netName = `net-${id}.svg`;
      const netPolys = made >= pool.length
        ? target.polys.map((poly) => poly.map(([x, y]) => [-y, x]))
        : target.polys;
      fs.writeFileSync(path.join(OUT, netName), netSvg(netPolys));
      const choiceNames = options.map((shape, index) => {
        const name = `body-${id}-${index}.svg`;
        fs.writeFileSync(path.join(OUT, name), solidSvg(shape.vertices, shape.faces, yaw));
        return `assets/solids/${name}`;
      });
      questions.push({
        level,
        net: `assets/solids/${netName}`,
        choices: choiceNames,
        answer,
        explain: `הפריסה מתקפלת ל${target.title}: ${target.about}. בשאר הגופים הפאות שונות, ולכן אי אפשר לקפל אותם מהפריסה הזו.`,
        key: `solids:${id}:${target.id}`,
      });
      made += 1;
    }
  });

  // The topic itself (title, instruction, times) is in catalog.js.
  const body = `QUESTIONS.solids = ${JSON.stringify(questions, null, 2)};
`;
  fs.writeFileSync(path.join(ROOT, "solids.js"), body);
  console.log(`wrote ${questions.length} questions, ${fs.readdirSync(OUT).length} images`);
}

main();
