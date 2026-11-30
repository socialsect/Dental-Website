"use client";

import { useLoader } from "@react-three/fiber";
import { forwardRef, useEffect, useMemo } from "react";
import * as THREE from "three";
import { asset } from "@/lib/asset";

/** Reads the compact mesh written by scripts/build-molar.mjs. */
function parse(buf: ArrayBuffer) {
  const [nv, ni] = new Uint32Array(buf, 0, 2);
  const pad = (n: number) => Math.ceil(n / 4) * 4;
  let o = 8;
  const pos = new Int16Array(buf, o, nv * 3);
  o += pad(nv * 6);
  const nrm = new Int8Array(buf, o, nv * 3);
  o += pad(nv * 3);
  const col = new Uint8Array(buf, o, nv * 3);
  o += pad(nv * 3);
  const idx = new Uint16Array(buf, o, ni);
  const g = new THREE.BufferGeometry();
  // positions were stored as halves, so scale them back up
  const p = new Float32Array(pos.length);
  for (let i = 0; i < pos.length; i++) p[i] = (pos[i] / 32767) * 2;
  g.setAttribute("position", new THREE.BufferAttribute(p, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(nrm, 3, true));
  g.setAttribute("color", new THREE.BufferAttribute(col, 3, true));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.translate(0, 0.06, 0);
  g.computeBoundingSphere();
  return g;
}

/** A soft contact shadow drawn once into a canvas. */
function shadowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const x = c.getContext("2d")!;
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(30,48,82,0.42)");
  g.addColorStop(0.45, "rgba(30,48,82,0.16)");
  g.addColorStop(1, "rgba(30,48,82,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

/** The hero tooth: a whole molar, glossy enamel over warmer roots, with a soft shadow under it. */
const Molar = forwardRef<THREE.Group>(function Molar(_, ref) {
  const buf = useLoader(THREE.FileLoader, asset("/models/molar.bin"), (l) => (l as THREE.FileLoader).setResponseType("arraybuffer"));
  const geometry = useMemo(() => parse(buf as ArrayBuffer), [buf]);
  const material = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        vertexColors: true,
        roughness: 0.3,
        clearcoat: 1,
        clearcoatRoughness: 0.09,
        sheen: 0.25,
        sheenColor: new THREE.Color("#fff4dd"),
        sheenRoughness: 0.5,
        specularIntensity: 0.6,
        envMapIntensity: 0.95,
      }),
    [],
  );
  const shadow = useMemo(shadowTexture, []);
  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
      shadow.dispose();
    },
    [geometry, material, shadow],
  );
  return (
    <group ref={ref}>
      <mesh geometry={geometry} material={material} />
      <mesh position={[0, -1.22, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.4, 1.6]} />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} />
      </mesh>
    </group>
  );
});

export default Molar;
