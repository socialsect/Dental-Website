// Sculpts the hero molar as a signed distance field and meshes it (surface nets).
// Run: node scripts/build-molar.mjs  ->  public/models/molar.bin
import { mkdirSync, writeFileSync } from "node:fs";

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ss = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const lerp = (a, b, t) => a + (b - a) * t;
const smin = (a, b, k) => {
  const h = clamp(0.5 + (0.5 * (b - a)) / k, 0, 1);
  return lerp(b, a, h) - k * h * (1 - h);
};
const smax = (a, b, k) => -smin(-a, -b, k);

const hash = (x, y, z) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
};
function noise(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const u = ss(0, 1, x - xi), v = ss(0, 1, y - yi), w = ss(0, 1, z - zi);
  const c = (i, j, k) => hash(xi + i, yi + j, zi + k);
  return (
    lerp(
      lerp(lerp(c(0, 0, 0), c(1, 0, 0), u), lerp(c(0, 1, 0), c(1, 1, 0), u), v),
      lerp(lerp(c(0, 0, 1), c(1, 0, 1), u), lerp(c(0, 1, 1), c(1, 1, 1), u), v),
      w,
    ) - 0.5
  );
}

// ---- occlusal surface: four cusps divided by a wandering fissure
const CUSPS = [[-0.3, 0.26, 0.27], [0.29, 0.25, 0.22], [-0.27, -0.27, 0.24], [0.3, -0.25, 0.27]];
function fissure(x, z) {
  const a = x - 0.045 * Math.sin(z * 7 + 0.6);
  const b = z - 0.04 * Math.sin(x * 8);
  return { a: Math.exp(-(a * a) / 0.0022), b: Math.exp(-(b * b) / 0.0026), pit: Math.exp(-(x * x + z * z) / 0.014) };
}
function top(x, z) {
  let h = 0.7;
  for (const [cx, cz, amp] of CUSPS) h += amp * Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / 0.03);
  const f = fissure(x, z);
  return h - 0.062 * f.a - 0.05 * f.b - 0.055 * f.pit;
}

function crown(x, y, z) {
  const bulge = Math.exp(-((y - 0.5) ** 2) / 0.1);
  const waist = ss(0.34, 0.02, y);
  const rx = 0.545 + 0.11 * bulge - 0.07 * waist;
  const rz = 0.495 + 0.1 * bulge - 0.07 * waist;
  // shallow developmental grooves running down the faces
  const groove =
    0.028 * Math.exp(-(x * x) / 0.004) * ss(0, 0.2, Math.abs(z) - 0.2) +
    0.02 * Math.exp(-(z * z) / 0.004) * ss(0, 0.2, Math.abs(x) - 0.25);
  const n = 2.7;
  const q = Math.pow(Math.pow(Math.abs(x) / rx, n) + Math.pow(Math.abs(z) / rz, n), 1 / n);
  const side = (q - 1) * Math.min(rx, rz) + groove * ss(0.2, 0.5, y);
  const cap = (y - top(x, z)) * 0.8;
  const floor = 0.06 - y;
  return smax(smax(side, cap, 0.17), floor, 0.14);
}

// ---- roots: tapered tubes along quadratic curves
function root(p, a, c, b, r0, r1, flat) {
  let d = 1e9;
  let prev = a, pr = r0;
  const N = 90;
  for (let i = 1; i <= N; i++) {
    const t = i / N, u = 1 - t;
    const q = [0, 1, 2].map((k) => u * u * a[k] + 2 * u * t * c[k] + t * t * b[k]);
    const r = lerp(r0, r1, Math.pow(t, 1.15));
    const ab = [q[0] - prev[0], q[1] - prev[1], q[2] - prev[2]];
    const ap = [p[0] - prev[0], p[1] - prev[1], p[2] - prev[2]];
    const h = clamp((ap[0] * ab[0] + ap[1] * ab[1] + ap[2] * ab[2]) / (ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2), 0, 1);
    const dx = ap[0] - ab[0] * h, dy = ap[1] - ab[1] * h, dz = (ap[2] - ab[2] * h) * flat;
    d = Math.min(d, Math.hypot(dx, dy, dz) - lerp(pr, r, h));
    prev = q;
    pr = r;
  }
  return d;
}

function sdf(x, y, z) {
  const p = [x, y, z];
  const r1 = root(p, [-0.27, 0.24, 0.17], [-0.5, -0.34, 0.27], [-0.27, -1.04, 0.22], 0.285, 0.045, 1.18);
  const r2 = root(p, [0.22, 0.24, 0.2], [0.3, -0.4, 0.31], [0.13, -1.16, 0.19], 0.275, 0.042, 1.2);
  const r3 = root(p, [0.24, 0.24, -0.2], [0.55, -0.3, -0.3], [0.43, -0.96, -0.24], 0.255, 0.045, 1.1);
  const r4 = root(p, [-0.18, 0.24, -0.22], [-0.26, -0.34, -0.34], [-0.1, -0.9, -0.28], 0.23, 0.045, 1.1);
  const roots = smin(smin(r1, r2, 0.07), smin(r3, r4, 0.07), 0.07);
  const d = smin(crown(x, y, z), roots, 0.17);
  return d + 0.005 * noise(x * 7, y * 7, z * 7) + 0.0012 * noise(x * 34, y * 34, z * 34);
}

// ---- surface nets
const CELL = 0.0235;
const MIN = [-0.82, -1.28, -0.75], MAX = [0.82, 1.14, 0.75];
const N = MIN.map((m, k) => Math.ceil((MAX[k] - m) / CELL) + 1);
const field = new Float32Array(N[0] * N[1] * N[2]);
const id = (i, j, k) => i + N[0] * (j + N[1] * k);
for (let k = 0; k < N[2]; k++)
  for (let j = 0; j < N[1]; j++)
    for (let i = 0; i < N[0]; i++) field[id(i, j, k)] = sdf(MIN[0] + i * CELL, MIN[1] + j * CELL, MIN[2] + k * CELL);

const cellVert = new Int32Array(field.length).fill(-1);
const verts = [];
for (let k = 0; k < N[2] - 1; k++)
  for (let j = 0; j < N[1] - 1; j++)
    for (let i = 0; i < N[0] - 1; i++) {
      const s = [0, 0, 0];
      let n = 0;
      for (let c = 0; c < 8; c++)
        for (const bit of [1, 2, 4]) {
          if (c & bit) continue;
          const o = c | bit;
          const at = (m) => [m & 1, (m >> 1) & 1, (m >> 2) & 1];
          const pa = at(c), pb = at(o);
          const a = field[id(i + pa[0], j + pa[1], k + pa[2])];
          const b = field[id(i + pb[0], j + pb[1], k + pb[2])];
          if (a < 0 === b < 0) continue;
          const t = a / (a - b);
          for (let m = 0; m < 3; m++) s[m] += pa[m] + t * (pb[m] - pa[m]);
          n++;
        }
      if (!n) continue;
      cellVert[id(i, j, k)] = verts.length;
      verts.push([i, j, k].map((v, m) => MIN[m] + (v + s[m] / n) * CELL));
    }

const normals = verts.map(([x, y, z]) => {
  const e = 0.004;
  const g = [sdf(x + e, y, z) - sdf(x - e, y, z), sdf(x, y + e, z) - sdf(x, y - e, z), sdf(x, y, z + e) - sdf(x, y, z - e)];
  const l = Math.hypot(...g) || 1;
  return g.map((v) => v / l);
});

const tris = [];
const AX = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
for (let k = 1; k < N[2] - 1; k++)
  for (let j = 1; j < N[1] - 1; j++)
    for (let i = 1; i < N[0] - 1; i++)
      for (let ax = 0; ax < 3; ax++) {
        const a = field[id(i, j, k)];
        const b = field[id(i + AX[ax][0], j + AX[ax][1], k + AX[ax][2])];
        if (a < 0 === b < 0) continue;
        const u = AX[(ax + 1) % 3], v = AX[(ax + 2) % 3];
        const q = [[0, 0], [1, 0], [1, 1], [0, 1]].map(
          ([s, t]) => cellVert[id(i - u[0] * s - v[0] * t, j - u[1] * s - v[1] * t, k - u[2] * s - v[2] * t)],
        );
        if (q.some((x) => x < 0)) continue;
        for (const o of a < 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) tris.push(q[o]);
      }

// ---- colour: porcelain-white enamel, warmer dentine roots, faint stain in the fissures
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const ENAMEL = hex("#f2eddf"), TIP = hex("#e9e8e0"), NECK = hex("#ecdfbd"), ROOT = hex("#e3cd9c"), APEX = hex("#eadcb8"), GROOVE = hex("#c9b489");
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const colors = verts.map(([x, y, z]) => {
  const jitter = noise(x * 5, y * 5, z * 5);
  let c = mix(ROOT, APEX, ss(-0.55, -1.05, y));
  c = mix(c, NECK, ss(-0.35, 0.12, y + jitter * 0.12));
  c = mix(c, ENAMEL, ss(0.12, 0.42, y + jitter * 0.1));
  c = mix(c, TIP, ss(0.82, 1.0, y));
  const f = fissure(x, z);
  c = mix(c, GROOVE, clamp(Math.max(f.a, f.b) * 0.55 + f.pit * 0.4, 0, 0.7) * ss(0.62, 0.74, y));
  const speck = noise(x * 26, y * 26, z * 26) * 0.035 + jitter * 0.025;
  return c.map((v) => Math.pow(clamp(v + speck, 0, 1), 2.2));
});

const nv = verts.length, ni = tris.length;
if (nv > 65535) throw new Error("too many vertices: " + nv);
const pos = new Int16Array(nv * 3), nrm = new Int8Array(nv * 3), col = new Uint8Array(nv * 3), idx = new Uint16Array(tris);
for (let i = 0; i < nv; i++)
  for (let k = 0; k < 3; k++) {
    pos[i * 3 + k] = Math.round((verts[i][k] / 2) * 32767);
    nrm[i * 3 + k] = Math.round(normals[i][k] * 127);
    col[i * 3 + k] = Math.round(colors[i][k] * 255);
  }
const pad = (a) => {
  const b = Buffer.from(a.buffer);
  return Buffer.concat([b, Buffer.alloc((4 - (b.length % 4)) % 4)]);
};
mkdirSync("public/models", { recursive: true });
writeFileSync(
  "public/models/molar.bin",
  Buffer.concat([Buffer.from(new Uint32Array([nv, ni]).buffer), pad(pos), pad(nrm), pad(col), Buffer.from(idx.buffer)]),
);
console.log({ nv, triangles: ni / 3 });
