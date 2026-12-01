"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Html, Lightformer, PerformanceMonitor, Sparkles } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import * as THREE from "three";
import { ARCH, archLayout, createGumGeometry, createGumMaterial, createRootGeometry, createSurfaceMaps, createToothGeometry } from "./toothGeometry";
import Molar from "./Molar";
import { hero, SPOTS } from "@/lib/hero";

/**
 * One continuous scene for the hero and the scroll story. `progress` runs
 * 0..1 over the whole section; s = progress * 6 lands on a whole number at
 * the centre of each screen of text:
 *   0 hero molar (drag to turn, shade swatches, hotspots) · 1 the tooth today · 2 3D scan
 *   3 gentle shaping · 4 the porcelain shell · 5 bonding and curing light · 6 new smile
 */

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const seg = (s: number, a: number, b: number) => clamp01((s - a) / (b - a));
const smooth = (t: number) => t * t * (3 - 2 * t);
const lerp = THREE.MathUtils.lerp;

type Pose = { x: number; y: number; sc: number; yaw: number; pitch: number; roll: number };

// Hero: words left, molar right. Story steps: the front tooth holds the centre with the
// words around it. On phones the tooth sits between headline and text. The incisor stands from root tip to edge around y = +0.47 of its group.
// 0 hero (molar) · 1 the tooth today · 2 scan · 3 shaping · 4 the porcelain shell · 5 bonding · 6 new smile
const VIEW_H = 2 * 6 * Math.tan((15 * Math.PI) / 180);

function frame(w: number, h: number) {
  const wide = w >= 1024;
  const viewW = (VIEW_H * w) / h;
  return {
    wide,
    x: wide ? 0.15 * viewW : 0,
    toothSc: wide ? Math.min(0.94, viewW * 0.19) : Math.min(0.6, viewW * 0.42),
    toothY: wide ? -0.36 : 0.14,
    molarSc: wide ? Math.min(1.02, viewW * 0.195) : Math.min(0.6, viewW * 0.41),
    molarY: wide ? -0.06 : 0.04,
  };
}

function poses(w: number, h: number): Pose[] {
  const f = frame(w, h);
  const turn = [
    { yaw: -0.5, pitch: 0.05, roll: 0 },
    { yaw: -0.5, pitch: 0.05, roll: 0 },
    { yaw: 0, pitch: 0.04, roll: 0 },
    { yaw: -0.85, pitch: 0.05, roll: 0.06 },
    { yaw: -0.75, pitch: 0.08, roll: 0 },
    { yaw: -0.15, pitch: 0.04, roll: 0 },
    { yaw: 0.45, pitch: 0.1, roll: 0.12 },
  ];
  return turn.map((t, i) => ({
    ...t,
    // the porcelain shell flies in from the right, so the tooth makes room
    x: i === 4 ? (f.wide ? -0.18 : -0.1) : 0,
    y: f.toothY - 0.47 * f.toothSc,
    sc: f.toothSc,
  }));
}

function poseAt(list: Pose[], s: number): Pose {
  const i = Math.min(list.length - 2, Math.max(0, Math.floor(s)));
  // hold on each stage for the middle of its screen, move between them
  const t = smooth(seg(s - i, 0.18, 0.82));
  const a = list[i];
  const b = list[i + 1];
  return {
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    sc: lerp(a.sc, b.sc, t),
    yaw: lerp(a.yaw, b.yaw, t),
    pitch: lerp(a.pitch, b.pitch, t),
    roll: lerp(a.roll, b.roll, t),
  };
}

const BRIGHT = new THREE.Color("#f7f4ec");
const STAINED = new THREE.Color("#dcc79c");

function porcelain(extra: THREE.MeshPhysicalMaterialParameters = {}) {
  return new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    color: BRIGHT.clone(),
    roughness: 0.2,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
    transmission: 0.14,
    thickness: 1.1,
    ior: 1.55,
    attenuationColor: new THREE.Color("#efe0c4"),
    attenuationDistance: 0.9,
    sheen: 0.35,
    sheenColor: new THREE.Color("#ffffff"),
    sheenRoughness: 0.4,
    specularIntensity: 0.7,
    envMapIntensity: 1.05,
    ...extra,
  });
}

function Story({ progress, reducedMotion }: { progress: MutableRefObject<number>; reducedMotion: boolean }) {
  const { size, gl } = useThree();
  useEffect(() => {
    gl.localClippingEnabled = true;
  }, [gl]);

  const group = useRef<THREE.Group>(null);
  const tooth = useRef<THREE.Group>(null);
  const neighbours = useRef<(THREE.Mesh | null)[]>([]);
  const gum = useRef<THREE.Mesh>(null);
  const crown = useRef<THREE.Mesh>(null);
  const core = useRef<THREE.Mesh>(null);
  const shell = useRef<THREE.Mesh>(null);
  const veneer = useRef<THREE.Mesh>(null);
  const veneerPivot = useRef<THREE.Group>(null);
  const root = useRef<THREE.Mesh>(null);
  const wire = useRef<THREE.Mesh>(null);
  const scan = useRef<THREE.Group>(null);
  const glow = useRef<THREE.Mesh>(null);
  const cure = useRef<THREE.PointLight>(null);
  const label = useRef<HTMLDivElement>(null);
  const molar = useRef<THREE.Group>(null);
  const sparkle = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const intro = useRef<number | null>(null);
  const sway = useRef(0);
  const still = useRef(1);
  const tint = useMemo(() => new THREE.Color(), []);
  const tmp = useMemo(() => ({ p: new THREE.Vector3(), n: new THREE.Vector3(), q: new THREE.Quaternion() }), []);
  const { camera } = useThree();
  const smoothS = useRef(0);

  const form = { squareness: 0.45, length: 0.1 };
  const geo = useMemo(() => {
    const arch = ARCH.map((t) => createToothGeometry(t.kind, form));
    const perfect = createToothGeometry("central", form);
    const chipped = createToothGeometry("central", { ...form, chip: true });
    const veneerG = perfect.clone();
    veneerG.scale(1.03, 1.012, 1.06);
    const coreG = perfect.clone();
    coreG.scale(0.965, 0.985, 0.84);
    coreG.translate(0, 0.004, -0.02);
    const rootG = createRootGeometry(0.6, 0.36, 1.2);
    const wireG = createToothGeometry("central", { ...form, seg: 40, rings: 22 });
    const gumG = createGumGeometry();
    return { arch, perfect, chipped, veneerG, coreG, rootG, wireG, gumG };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(
    () => () => {
      geo.arch.forEach((g) => g.dispose());
      [geo.perfect, geo.chipped, geo.veneerG, geo.coreG, geo.rootG, geo.wireG, geo.gumG].forEach((g) => g.dispose());
    },
    [geo],
  );

  const layout = useMemo(() => archLayout(), []);
  const H = 1.08 * (1 + 0.1 * 0.12);

  const planes = useMemo(
    () => ({
      shellLocal: new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.005),
      veneerLocal: new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.012),
      scanLocal: new THREE.Plane(new THREE.Vector3(0, -1, 0), 0),
      shell: new THREE.Plane(),
      veneer: new THREE.Plane(),
      scan: new THREE.Plane(),
    }),
    [],
  );

  const mats = useMemo(() => {
    const neighbour = porcelain({ transparent: true });
    const crownM = porcelain();
    const shellM = porcelain({ transparent: true, side: THREE.DoubleSide, clippingPlanes: [planes.shell], transmission: 0, color: STAINED.clone() });
    const veneerM = porcelain({
      transparent: true,
      side: THREE.DoubleSide,
      clippingPlanes: [planes.veneer],
      transmission: 0.08,
      color: new THREE.Color("#fbfaf5"),
    });
    const coreM = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#e2cc9f"),
      roughness: 0.55,
      clearcoat: 0.15,
      clearcoatRoughness: 0.5,
      sheen: 0.2,
      envMapIntensity: 0.9,
    });
    const rootM = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#e4cfa2"),
      roughness: 0.34,
      clearcoat: 0.8,
      clearcoatRoughness: 0.14,
      transparent: true,
      envMapIntensity: 0.9,
    });
    const wireM = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#3f74e0"),
      wireframe: true,
      transparent: true,
      opacity: 0,
      clippingPlanes: [planes.scan],
      depthWrite: false,
    });
    const maps = createSurfaceMaps();
    maps.enamel.repeat.set(2, 2);
    for (const m of [crownM, shellM, neighbour]) {
      m.bumpMap = maps.enamel;
      m.bumpScale = 0.35;
    }
    veneerM.bumpMap = maps.enamel;
    veneerM.bumpScale = 0.15;
    rootM.bumpMap = maps.cementum;
    rootM.bumpScale = 0.45;
    coreM.bumpMap = maps.cementum;
    coreM.bumpScale = 0.5;
    const gumM = createGumMaterial();
    gumM.transparent = true;
    return { neighbour, crownM, shellM, veneerM, coreM, rootM, wireM, gumM };
  }, [planes]);
  useEffect(() => () => Object.values(mats).forEach((m) => m.dispose()), [mats]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    // on phones, tilting the device tilts the molar
    const clampTilt = (v: number) => Math.max(-1.6, Math.min(1.6, v));
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      pointer.current.x = clampTilt(e.gamma / 22);
      pointer.current.y = clampTilt((e.beta - 45) / 30);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("deviceorientation", onTilt);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("deviceorientation", onTilt);
    };
  }, []);

  const poseList = useMemo(() => poses(size.width, size.height), [size.width, size.height]);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const target = progress.current * 6;
    // a little inertia so stage changes never snap; none under reduced motion
    smoothS.current = reducedMotion ? Math.round(target) : THREE.MathUtils.damp(smoothS.current, target, 7, dt);
    const s = smoothS.current;
    const g = group.current;
    const tg = tooth.current;
    if (!g || !tg) return;

    // ---- the group's pose
    const p = poseAt(poseList, s);
    const live = reducedMotion ? 0 : 1;
    g.position.set(p.x, p.y + Math.sin(t * 0.6) * 0.025 * live, 0);
    // the hero molar turns away as the front tooth of the story arrives
    const leave = smooth(seg(s, 0.12, 0.52));
    const arrive = smooth(seg(s, 0.46, 0.9));
    g.scale.setScalar(Math.max(0.0001, p.sc * arrive));
    g.visible = arrive > 0.001;
    const mg = molar.current;
    if (mg) {
      const f = frame(size.width, size.height);
      // entrance: the molar rises and turns into place the first time it is drawn
      if (intro.current === null) intro.current = t;
      const inT = reducedMotion ? 1 : clamp01((t - intro.current) / 1.1);
      const inE = 1 - Math.pow(1 - inT, 3);

      // dragging turns it; after letting go it keeps spinning and settles
      // once it has arrived, the molar turns once on its own to show it can be turned
      if (inT >= 1 && !hero.demoed && !hero.touched && live) {
        hero.demoed = true;
        hero.vy = 0.11;
      }
      if (!hero.dragging) {
        hero.yaw += hero.vy;
        hero.vy *= 0.94;
        hero.pitch += hero.vp;
        hero.vp *= 0.9;
        hero.pitch = THREE.MathUtils.damp(hero.pitch, 0, 1.6, dt);
        if (!hero.hold) sway.current += dt * live;
      }
      // ease the idle motion out while a hotspot is in use, and back in after
      still.current = THREE.MathUtils.damp(still.current, hero.hold ? 0 : 1, 6, dt);
      const idle = live * still.current;

      mg.visible = leave < 0.999;
      // phones: fit the molar into the measured gap between the title lines
      let molarSc = f.molarSc;
      let molarY = f.molarY;
      if (!f.wide && hero.band && hero.band.bottom > hero.band.top) {
        const perPx = VIEW_H / size.height;
        const gap = (hero.band.bottom - hero.band.top) * perPx;
        molarSc = Math.max(0.2, Math.min(gap * 0.52, ((VIEW_H * size.width) / size.height) * 0.5));
        molarY = (size.height / 2 - (hero.band.top + hero.band.bottom) / 2) * perPx;
      }
      mg.scale.setScalar(Math.max(0.0001, molarSc * (1 - leave) * (0.78 + 0.22 * inE)));
      mg.position.set(0, molarY + Math.sin(t * 0.7) * 0.03 * idle + leave * 0.35 - (1 - inE) * 0.35, 0);
      mg.rotation.set(
        0.38 + hero.pitch + pointer.current.y * 0.06 * idle,
        -0.45 + Math.sin(sway.current * 0.28) * 0.42 * live + pointer.current.x * 0.18 * idle + hero.yaw + leave * 3.2 - (1 - inE) * 1.6,
        -0.05,
      );
      mg.updateMatrixWorld();

      // the chosen shade, eased so the colour flows
      const mesh = mg.children[0] as THREE.Mesh | undefined;
      const mat = mesh?.material as THREE.MeshPhysicalMaterial | undefined;
      if (mat) {
        mat.color.lerp(tint.set(hero.tint), 1 - Math.pow(0.004, dt));
        // a new shade arrives with a soft shine across the enamel
        mat.emissive.setRGB(1, 0.98, 0.94).multiplyScalar(hero.flash * 0.38);
      }
      hero.flash = Math.max(0, hero.flash - dt * 1.4);
      // light motes drift round the molar while it holds the stage
      const sp = sparkle.current;
      if (sp) {
        sp.visible = leave < 0.6 && live === 1;
        sp.position.copy(mg.position);
        sp.scale.setScalar(molarSc * (1 - leave) * (1 + hero.flash * 0.25));
      }

      // hotspots follow their point on the molar and hide when it faces away
      mg.getWorldQuaternion(tmp.q);
      SPOTS.forEach((spot, i) => {
        const el = hero.spotEls[i];
        if (!el) return;
        tmp.p.set(...spot.local).applyMatrix4(mg.matrixWorld).project(camera);
        tmp.n.set(...spot.normal).normalize().applyQuaternion(tmp.q);
        const show = tmp.n.z > 0.25 && leave < 0.03 && inE > 0.97;
        el.style.transform = `translate(${((tmp.p.x + 1) / 2) * size.width}px, ${((1 - tmp.p.y) / 2) * size.height}px)`;
        el.style.opacity = show ? "1" : "0";
        el.style.pointerEvents = show ? "auto" : "none";
      });
    }
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, p.yaw + (Math.sin(t * 0.3) * 0.05 + pointer.current.x * 0.08) * live, 5, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, p.pitch + pointer.current.y * 0.04 * live, 5, dt);
    g.rotation.z = THREE.MathUtils.damp(g.rotation.z, p.roll, 5, dt);

    // ---- single tooth vs the whole smile
    const k = 1; // the story shows one tooth throughout
    const L = layout[3];
    tg.position.set(lerp(L.x, 0, k), lerp(L.yLift, 0, k), lerp(L.z, 0, k));
    tg.rotation.y = lerp(L.rotY, 0, k);
    neighbours.current.forEach((m, i) => {
      if (!m) return;
      const N = layout[i];
      const side = ARCH[i].side;
      m.position.set(N.x + side * k * 2.2, N.yLift, N.z - k * 0.6);
      m.rotation.set(0, N.rotY, 0);
      m.visible = k < 0.98;
    });
    mats.neighbour.opacity = 1 - smooth(clamp01(k * 1.6));
    mats.neighbour.depthWrite = mats.neighbour.opacity > 0.95;
    mats.gumM.opacity = 1 - smooth(clamp01(k * 2.2));
    mats.gumM.depthWrite = mats.gumM.opacity > 0.95;
    if (gum.current) {
      gum.current.visible = mats.gumM.opacity > 0.01;
      gum.current.position.y = k * 0.4;
    }

    // ---- the tooth today: stained, chipped, root revealed
    const stain = seg(s, 0.35, 0.9) * (1 - seg(s, 4.98, 5.02));
    mats.crownM.color.copy(BRIGHT).lerp(STAINED, stain);
    if (crown.current) {
      crown.current.geometry = s > 0.55 && s < 2.3 ? geo.chipped : geo.perfect;
      crown.current.visible = s < 2.24 || s >= 5.02;
    }
    const r = 1;
    if (root.current) {
      root.current.visible = r > 0.01;
      root.current.scale.set(1, Math.max(0.001, r), 1);
      mats.rootM.opacity = r;
    }

    // ---- visit 1: the scan line sweeps up and draws the mesh
    const sweep = seg(s, 1.25, 1.95);
    const scanY = lerp(-H / 2 - 0.05, H / 2 + 0.1, sweep);
    mats.wireM.opacity = 0.55 * seg(s, 1.2, 1.35) * (1 - seg(s, 2.1, 2.35));
    if (wire.current) wire.current.visible = mats.wireM.opacity > 0.01;
    planes.scanLocal.constant = scanY;
    if (scan.current) {
      scan.current.position.y = scanY;
      scan.current.visible = sweep > 0.001 && sweep < 0.999;
    }

    // ---- visit 2: the front layer comes away
    const prep = smooth(seg(s, 2.3, 2.9));
    if (core.current) core.current.visible = s >= 2.22 && s < 5.02;
    if (shell.current) {
      shell.current.visible = s >= 2.22 && s < 3.0;
      shell.current.position.set(prep * 0.15, prep * 0.08, prep * 0.85);
      shell.current.rotation.y = prep * 0.35;
      mats.shellM.opacity = 1 - seg(s, 2.55, 2.95);
    }
    if (label.current) {
      const lo = seg(s, 2.4, 2.65) * (1 - seg(s, 3.25, 3.5));
      label.current.style.opacity = String(lo);
    }

    // ---- the lab and visit 3: the porcelain shell arrives and is bonded
    const bond = smooth(seg(s, 4.05, 4.65));
    if (veneerPivot.current && veneer.current) {
      veneer.current.visible = s >= 2.9 && s < 5.02;
      mats.veneerM.opacity = seg(s, 2.9, 3.3);
      veneerPivot.current.position.set(lerp(0.95, 0, bond), lerp(0.08, 0, bond), lerp(0.9, 0, bond));
      const spin = reducedMotion ? 0 : Math.sin(t * 0.7) * 0.25;
      veneerPivot.current.rotation.set(lerp(0.05, 0, bond), lerp(-1.05 + spin, 0, bond), 0);
    }
    const c = seg(s, 4.62, 4.75) * (1 - seg(s, 4.92, 5.05));
    const flicker = 0.85 + 0.15 * Math.sin(t * 40) * live;
    if (cure.current) cure.current.intensity = c * 9 * flicker;
    if (glow.current) {
      glow.current.visible = c > 0.01;
      (glow.current.material as THREE.MeshBasicMaterial).opacity = c * 0.55 * flicker;
    }

    // ---- world-space clipping planes follow their meshes
    if (shell.current) {
      shell.current.updateWorldMatrix(true, false);
      planes.shell.copy(planes.shellLocal).applyMatrix4(shell.current.matrixWorld);
    }
    if (veneer.current) {
      veneer.current.updateWorldMatrix(true, false);
      planes.veneer.copy(planes.veneerLocal).applyMatrix4(veneer.current.matrixWorld);
    }
    if (wire.current) {
      wire.current.updateWorldMatrix(true, false);
      planes.scan.copy(planes.scanLocal).applyMatrix4(wire.current.matrixWorld);
    }
  });

  const glowMat = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const x = c.getContext("2d")!;
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(120,160,255,1)");
    g.addColorStop(0.35, "rgba(80,120,255,0.45)");
    g.addColorStop(1, "rgba(60,100,255,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
    const map = new THREE.CanvasTexture(c);
    return new THREE.MeshBasicMaterial({ map, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  }, []);

  return (
    <>
    <Molar ref={molar} />
    <group ref={sparkle}>
      <Sparkles count={50} scale={[3.4, 3.2, 2.4]} size={5.5} speed={0.28} opacity={0.9} color="#b9cdf3" noise={0.6} />
    </group>
    <group ref={group}>
      <mesh ref={gum} geometry={geo.gumG} material={mats.gumM} />
      {ARCH.map((a, i) =>
        i === 3 ? null : (
          <mesh
            key={`${a.kind}-${a.side}`}
            ref={(m) => {
              neighbours.current[i] = m;
            }}
            geometry={geo.arch[i]}
            material={mats.neighbour}
          />
        ),
      )}

      <group ref={tooth}>
        <mesh ref={crown} geometry={geo.perfect} material={mats.crownM} />
        <mesh ref={core} geometry={geo.coreG} material={mats.coreM} visible={false} />
        <mesh ref={shell} geometry={geo.chipped} material={mats.shellM} visible={false} />
        <mesh ref={root} geometry={geo.rootG} material={mats.rootM} position={[0.0, H * 0.3, -0.03]} />
        <mesh ref={wire} geometry={geo.wireG} material={mats.wireM} scale={1.004} visible={false} />

        {/* the scan line: a thin bright bar and a faint sheet of light */}
        <group ref={scan} visible={false}>
          <mesh>
            <boxGeometry args={[1.5, 0.008, 0.9]} />
            <meshBasicMaterial color="#4d82ff" transparent opacity={0.9} />
          </mesh>
          <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.5, 0.9]} />
            <meshBasicMaterial color="#8fb0ff" transparent opacity={0.16} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
        </group>

        <group ref={veneerPivot}>
          <mesh ref={veneer} geometry={geo.veneerG} material={mats.veneerM} visible={false} />
        </group>

        {/* the curing light */}
        <pointLight ref={cure} position={[0, -0.1, 0.9]} color="#4a7bff" intensity={0} distance={4} decay={1.5} />
        <mesh ref={glow} position={[0, -0.12, 0.55]} material={glowMat} visible={false}>
          <planeGeometry args={[1.3, 1.3]} />
        </mesh>

        <Html position={[0.55, -0.05, 0.25]} center zIndexRange={[5, 0]} style={{ pointerEvents: "none" }}>
          <div
            ref={label}
            style={{ opacity: 0 }}
            className="whitespace-nowrap bg-ink px-3 py-1.5 font-sans text-[13px] font-medium text-bg"
          >
            0.5 mm removed
          </div>
        </Html>
      </group>
    </group>
    </>
  );
}

function Daylight({ reducedMotion }: { reducedMotion: boolean }) {
  const light = useRef<THREE.SpotLight>(null);
  const tgt = useMemo(() => new THREE.Object3D(), []);
  useFrame((state) => {
    if (!light.current) return;
    const t = reducedMotion ? 0 : state.clock.elapsedTime;
    light.current.position.set(-3.2 + Math.sin(t * 0.18) * 1.8, 5, 3.4);
  });
  return (
    <>
      <primitive object={tgt} position={[0.6, 0, 0]} />
      <spotLight ref={light} target={tgt} intensity={34} angle={0.55} penumbra={0.9} color="#fff6e8" distance={20} decay={1.6} />
    </>
  );
}

function Ready({ onReady }: { onReady: () => void }) {
  useEffect(() => {
    const id = requestAnimationFrame(() => requestAnimationFrame(onReady));
    return () => cancelAnimationFrame(id);
  }, [onReady]);
  return null;
}

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export default function StoryScene({
  progress,
  className,
  label,
  poster,
}: {
  progress: MutableRefObject<number>;
  className?: string;
  label: string;
  poster?: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [ready, setReady] = useState(false);
  const [webgl, setWebgl] = useState(true);
  // start sharp, drop to 1x if the device cannot keep up
  const [dpr, setDpr] = useState(1.5);

  useEffect(() => setWebgl(hasWebGL()), []);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const on = () => setReducedMotion(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "200px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} className={className} role="img" aria-label={label}>
      {poster && (
        <img
          src={poster}
          alt=""
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover max-lg:object-[72%_50%] transition-opacity duration-700 ${ready && webgl ? "opacity-0" : "opacity-100"}`}
        />
      )}
      {webgl && (
        <Canvas
          frameloop={visible ? "always" : "never"}
          dpr={dpr}
          camera={{ position: [0, 0, 6], fov: 30 }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          onCreated={({ gl }) => {
            gl.toneMapping = THREE.ACESFilmicToneMapping;
            gl.toneMappingExposure = 0.98;
          }}
        >
          <ambientLight intensity={0.14} />
          <directionalLight position={[4, 3, 5]} intensity={0.5} color="#eef4f6" />
          <directionalLight position={[-1, 1.5, -5]} intensity={1.4} color="#ffffff" />
          <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(1.5)} />
          <Suspense fallback={null}>
            <Daylight reducedMotion={reducedMotion} />
            <Story progress={progress} reducedMotion={reducedMotion} />
            {/* a studio built in code: soft boxes for the enamel to reflect, nothing to download */}
            <Environment resolution={256} environmentIntensity={0.9}>
              <color attach="background" args={["#e9eef6"]} />
              <Lightformer form="rect" intensity={2.4} position={[0, 4, 1]} rotation-x={Math.PI / 2} scale={[8, 4, 1]} />
              <Lightformer form="rect" intensity={1.6} position={[-5, 1, 2]} rotation-y={Math.PI / 2} scale={[4, 6, 1]} />
              <Lightformer form="rect" intensity={1.2} position={[5, 0.5, 1]} rotation-y={-Math.PI / 2} scale={[4, 5, 1]} color="#f2f6ff" />
              <Lightformer form="ring" intensity={1.5} position={[0, 1, 5]} scale={2.5} />
              <Lightformer form="rect" intensity={0.8} position={[0, -3, 0]} rotation-x={-Math.PI / 2} scale={[8, 8, 1]} color="#dfe6f0" />
            </Environment>
            <Ready onReady={() => setReady(true)} />
          </Suspense>
        </Canvas>
      )}
    </div>
  );
}
