import * as THREE from "three";

export type ToothKind = "central" | "lateral" | "canine";

export type FormStyle = {
  /** 0 = rounded, softly tapered (feminine); 1 = squarer, broader (bold) */
  squareness: number;
  /** extra length of the incisal edge, 0..1 */
  length: number;
  /** carve a small chip off the distal incisal corner (the "before" tooth) */
  chip?: boolean;
  /** mesh density (around, along); lower for the scan wireframe */
  seg?: number;
  rings?: number;
};

const BASE: Record<ToothKind, { w: number; h: number; t: number; cusp: number }> = {
  central: { w: 0.86, h: 1.08, t: 0.36, cusp: 0.015 },
  lateral: { w: 0.66, h: 0.94, t: 0.32, cusp: 0.03 },
  canine: { w: 0.76, h: 1.04, t: 0.42, cusp: 0.12 },
};

function smoothstep(a: number, b: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

/**
 * A crown of an upper anterior tooth, modelled as a loft of superellipse
 * cross-sections from the incisal edge (v=0, bottom) to the cervical
 * margin (v=1, top). Labial face is convex, lingual face shovel-shaped,
 * the incisal edge thin and slightly translucent, the cervical third
 * narrower and thicker. Vertex colours carry the incisal translucency
 * and the warmer cervical tone that real enamel shows.
 */
export function createToothGeometry(kind: ToothKind, style: FormStyle): THREE.BufferGeometry {
  const b = BASE[kind];
  const squareness = style.squareness;
  const H = b.h * (1 + style.length * 0.12);
  const W = b.w * (0.97 + squareness * 0.06);
  const T = b.t;

  const SEG = style.seg ?? 72; // around
  const RINGS = style.rings ?? 64; // along height
  const positions: number[] = [];
  const colors: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  // superellipse exponent: higher = squarer outline
  const nOutline = 2.2 + squareness * 1.6;

  const incisal = new THREE.Color("#c9d3da"); // bluish translucent edge
  const body = new THREE.Color("#fbf8f1");
  const cervical = new THREE.Color("#efe3cc");
  const tmp = new THREE.Color();

  // ring parameter s runs past 0 and 1 to round off both ends
  const ringCount = RINGS + 1;
  for (let r = 0; r < ringCount; r++) {
    const s = r / RINGS; // 0..1
    // map s to v with extra end-cap compression
    const v = s;

    // width profile: widest just above incisal third, narrowing to cervical
    const widthProfile =
      (0.92 + 0.08 * smoothstep(0, 0.2, v)) * (1 - (0.4 - squareness * 0.12) * smoothstep(0.22, 1.0, v));
    // round the incisal corners (less when square)
    const edgeRound = 1 - (1 - smoothstep(0, 0.16, v)) * (0.03 + (1 - squareness) * 0.09);
    // close the cervical end into a rounded U, the way a crown meets the gum
    const capT = Math.min(1, Math.max(0, (v - 0.82) / 0.18));
    const capTop = Math.sqrt(Math.max(0, 1 - capT * capT));
    const a = (W / 2) * widthProfile * edgeRound * Math.max(capTop, 0.0001);

    // labio-lingual thickness: thin incisal edge, thick cervical third
    const thick = (T / 2) * (0.16 + 0.84 * smoothstep(-0.05, 0.62, v)) * Math.max(capTop, 0.0001);
    const thickEdge = thick;

    // the crown leans lingually toward the cervical (labial profile curve)
    const zCenter = -0.12 * T * (v - 0.25) ** 2 * 2;

    const y = v * H;

    tmp.copy(incisal).lerp(body, smoothstep(0.0, 0.22, v)).lerp(cervical, smoothstep(0.55, 1.0, v));

    for (let i = 0; i < SEG; i++) {
      const th = (i / SEG) * Math.PI * 2;
      const c = Math.cos(th);
      const sn = Math.sin(th);
      const x = a * Math.sign(c) * Math.abs(c) ** (2 / nOutline);
      let z = Math.sign(sn) * Math.abs(sn) ** (2 / 2.3);
      // labial (z>0) convex and fuller; lingual (z<0) flatter, shovel-shaped
      z = z > 0 ? z * thickEdge * 1.0 : z * thickEdge * 0.72;
      // lingual fossa: slight concavity in the middle of the lingual face
      if (z < 0) {
        const xn = a > 0 ? x / a : 0;
        z += thickEdge * 0.22 * (1 - xn * xn) * smoothstep(0.05, 0.5, v) * (1 - smoothstep(0.6, 0.95, v));
      }
      // labial horizontal curvature: the face wraps around the arch
      z -= (x * x) * 0.18;
      // three developmental lobes on the labial face, fading toward the gum
      if (z > 0 && a > 0) {
        const xl = x / a;
        z -= thickEdge * 0.05 * Math.cos(xl * Math.PI * 1.5) ** 2 * (1 - smoothstep(0.1, 0.6, v)) * (1 - xl * xl);
      }
      // canine cusp / incisal edge shape
      const xn2 = a > 0 ? x / a : 0;
      const cuspDrop = b.cusp * (1 - Math.abs(xn2) ** 1.4) * (1 - smoothstep(0, 0.3, v));
      // slight mesial-distal asymmetry so the edge is not mechanically flat
      const asym = 0.012 * xn2 * (1 - smoothstep(0, 0.25, v));
      // a worn, chipped distal corner
      let chipLift = 0;
      if (style.chip && xn2 > 0.3) {
        const k = smoothstep(0.3, 0.85, xn2) * (1 - smoothstep(0.0, 0.2, v));
        chipLift = k * 0.11;
      }
      positions.push(x, y - cuspDrop + asym + chipLift, z + zCenter);
      colors.push(tmp.r, tmp.g, tmp.b);
      uvs.push(i / SEG, v);
    }
  }

  for (let r = 0; r < RINGS; r++) {
    for (let i = 0; i < SEG; i++) {
      const a0 = r * SEG + i;
      const a1 = r * SEG + ((i + 1) % SEG);
      const b0 = (r + 1) * SEG + i;
      const b1 = (r + 1) * SEG + ((i + 1) % SEG);
      indices.push(a0, b0, a1, a1, b0, b1);
    }
  }

  // incisal cap (fan)
  const bottomCenter = positions.length / 3;
  let cx = 0,
    cy = 0,
    cz = 0;
  for (let i = 0; i < SEG; i++) {
    cx += positions[i * 3];
    cy += positions[i * 3 + 1];
    cz += positions[i * 3 + 2];
  }
  positions.push(cx / SEG, cy / SEG - 0.004, cz / SEG);
  colors.push(incisal.r, incisal.g, incisal.b);
  uvs.push(0.5, 0);
  for (let i = 0; i < SEG; i++) indices.push(bottomCenter, i, (i + 1) % SEG);

  // cervical cap
  const topCenter = positions.length / 3;
  const last = RINGS * SEG;
  cx = cy = cz = 0;
  for (let i = 0; i < SEG; i++) {
    cx += positions[(last + i) * 3];
    cy += positions[(last + i) * 3 + 1];
    cz += positions[(last + i) * 3 + 2];
  }
  positions.push(cx / SEG, cy / SEG + 0.004, cz / SEG);
  colors.push(cervical.r, cervical.g, cervical.b);
  uvs.push(0.5, 1);
  for (let i = 0; i < SEG; i++) indices.push(topCenter, last + ((i + 1) % SEG), last + i);

  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  // centre vertically so rotation happens around the crown's middle
  g.translate(0, -H / 2, 0);
  g.computeBoundingSphere();
  return g;
}

/** The six upper anterior teeth, canine to canine, placed on a dental arch. */
export const ARCH: { kind: ToothKind; side: -1 | 1; order: number }[] = [
  { kind: "canine", side: -1, order: 2 },
  { kind: "lateral", side: -1, order: 1 },
  { kind: "central", side: -1, order: 0 },
  { kind: "central", side: 1, order: 0 },
  { kind: "lateral", side: 1, order: 1 },
  { kind: "canine", side: 1, order: 2 },
];

export function archLayout(gap = 0.012) {
  // walk outward from the midline along a parabolic arch
  const widths = { central: 0.86, lateral: 0.66, canine: 0.76 };
  const out: { x: number; z: number; rotY: number; yLift: number }[] = [];
  for (const t of ARCH) {
    let s = 0;
    const seq: ToothKind[] = ["central", "lateral", "canine"];
    for (let k = 0; k < t.order; k++) s += widths[seq[k]] + gap;
    s += widths[t.kind] / 2;
    // arc-length approx along z = -k x^2
    const k = 0.26;
    // convert arc length to x on the parabola (first-order correction)
    const x = (s / Math.sqrt(1 + (k * s) ** 2 * 1.3)) * t.side;
    const z = -k * x * x;
    const slope = -2 * k * x;
    const rotY = Math.atan(slope) * -1;
    const yLift = t.kind === "lateral" ? 0.05 : t.kind === "canine" ? 0.01 : 0;
    out.push({ x, z, rotY, yLift });
  }
  return out;
}

/**
 * The root of an upper central incisor: a single conical root, slightly
 * flattened labio-lingually, tapering to a rounded apex. Starts at the
 * cervical line of the crown (y = 0 here, apex at +length).
 */
export function createRootGeometry(width = 0.62, thick = 0.4, length = 1.25): THREE.BufferGeometry {
  const SEG = 48;
  const RINGS = 40;
  const ruv: number[] = [];
  const positions: number[] = [];
  const indices: number[] = [];
  for (let r = 0; r <= RINGS; r++) {
    const v = r / RINGS;
    // taper: holds its width for a while, then narrows to a rounded apex
    const taper = Math.max(0.015, Math.pow(1 - Math.pow(v, 1.8), 0.6) * (1 - 0.35 * v));
    const a = (width / 2) * taper;
    const b = (thick / 2) * taper;
    // a gentle distal curve near the apex, as real roots have
    const bend = 0.06 * v * v;
    const y = v * length;
    for (let i = 0; i < SEG; i++) {
      const th = (i / SEG) * Math.PI * 2;
      positions.push(Math.cos(th) * a + bend, y, Math.sin(th) * b - 0.04 * v);
      ruv.push(i / SEG, v);
    }
  }
  for (let r = 0; r < RINGS; r++) {
    for (let i = 0; i < SEG; i++) {
      const a0 = r * SEG + i;
      const a1 = r * SEG + ((i + 1) % SEG);
      const b0 = (r + 1) * SEG + i;
      const b1 = (r + 1) * SEG + ((i + 1) % SEG);
      indices.push(a0, b0, a1, a1, b0, b1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(ruv, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

/**
 * The gum (gingiva) of the upper front arch: a sheet that follows the
 * arch, its lower margin scalloped around each crown, highest over the
 * middle of every tooth and dipping into a papilla between neighbours,
 * the way real gums hold the teeth. The margin rolls inward so the crowns
 * appear to emerge from it.
 */
export function createGumGeometry(gap = 0.012): THREE.BufferGeometry {
  const layout = archLayout(gap);
  const k = 0.26;
  const widths = { central: 0.86, lateral: 0.66, canine: 0.76 };
  const teeth = ARCH.map((t, i) => ({ x: layout[i].x, hw: widths[t.kind] / 2, lift: layout[i].yLift }));
  const xs = teeth.map((t) => t.x);
  const xMin = Math.min(...xs) - 0.62;
  const xMax = Math.max(...xs) + 0.62;

  const margin = (x: number) => {
    // nearest tooth decides the scallop
    let best = teeth[0];
    for (const t of teeth) if (Math.abs(x - t.x) < Math.abs(x - best.x)) best = t;
    const tt = Math.min(1, Math.abs(x - best.x) / (best.hw + gap / 2));
    const centre = 0.3 + best.lift;
    const papilla = 0.02 + best.lift * 0.5;
    const outside = Math.abs(x) > Math.max(...xs.map(Math.abs)) ? 1 : 0;
    const y = papilla + (centre - papilla) * Math.pow(1 - tt * tt, 0.55);
    return outside ? centre : y;
  };

  const U = 260;
  const V = 26;
  const top = 1.05;
  const positions: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i <= U; i++) {
    const x = xMin + ((xMax - xMin) * i) / U;
    const z = -k * x * x;
    const nx = 2 * k * x;
    const nl = Math.hypot(nx, 1);
    // close the two ends of the sheet softly
    const endT = Math.min(1, Math.min(i, U - i) / (U * 0.06));
    const end = Math.sin((endT * Math.PI) / 2);
    const m = margin(x);
    for (let j = 0; j <= V; j++) {
      const v = j / V;
      const y = m + (top - m) * v;
      // rolled margin, a fuller middle over the roots, rounding back at the top
      const roll = Math.sin((Math.min(1, v / 0.14) * Math.PI) / 2);
      const crest = Math.cos((Math.max(0, v - 0.78) / 0.22) * (Math.PI / 2));
      const off = (0.11 + 0.12 * roll + 0.05 * v) * crest * end;
      positions.push(x + (nx / nl) * off, lerpNum(top - 0.02, y, end), z + (1 / nl) * off);
    }
  }
  for (let i = 0; i < U; i++) {
    for (let j = 0; j < V; j++) {
      const a = i * (V + 1) + j;
      const b = (i + 1) * (V + 1) + j;
      indices.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

function lerpNum(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

/** Wet, living gum tissue. */
export function createGumMaterial(): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#c4646f"),
    roughness: 0.32,
    metalness: 0,
    clearcoat: 0.8,
    clearcoatRoughness: 0.18,
    sheen: 0.6,
    sheenColor: new THREE.Color("#ff9aa2"),
    sheenRoughness: 0.5,
    specularIntensity: 0.6,
    side: THREE.DoubleSide,
    envMapIntensity: 0.9,
  });
}

/**
 * Surface detail drawn once into canvases: perikymata (the fine horizontal
 * growth lines every real enamel surface carries) for the crown, and the
 * matte, faintly fibrous texture of cementum for the root. Used as bump maps.
 */
export function createSurfaceMaps() {
  const make = (w: number, h: number, draw: (x: CanvasRenderingContext2D) => void) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const x = c.getContext("2d")!;
    draw(x);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  };
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const enamel = make(512, 512, (x) => {
    x.fillStyle = "#808080";
    x.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 3 + rnd() * 3) {
      const g = 110 + rnd() * 40;
      x.strokeStyle = `rgb(${g},${g},${g})`;
      x.globalAlpha = 0.35 + rnd() * 0.3;
      x.lineWidth = 1 + rnd() * 1.4;
      x.beginPath();
      x.moveTo(0, y);
      for (let px = 0; px <= 512; px += 32) x.lineTo(px, y + Math.sin(px * 0.02 + y) * 1.5);
      x.stroke();
    }
    x.globalAlpha = 1;
    for (let i = 0; i < 9000; i++) {
      const g = 100 + rnd() * 56;
      x.fillStyle = `rgb(${g},${g},${g})`;
      x.fillRect(rnd() * 512, rnd() * 512, 1, 1);
    }
  });
  const cementum = make(256, 256, (x) => {
    x.fillStyle = "#808080";
    x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 14000; i++) {
      const g = 70 + rnd() * 120;
      x.fillStyle = `rgb(${g},${g},${g})`;
      x.fillRect(rnd() * 256, rnd() * 256, 1 + rnd() * 2, 1 + rnd() * 6);
    }
  });
  return { enamel, cementum };
}
