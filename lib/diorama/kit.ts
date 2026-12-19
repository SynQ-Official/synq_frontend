import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/** Shared helpers for the diorama: seeded noise, canvas textures, materials and small mesh builders. */

export type V3 = [number, number, number];

export function random(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function canvasTexture(width: number, height: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, srgb = true) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d")!, width, height);
  const texture = new THREE.CanvasTexture(canvas);
  if (srgb) texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** Grey speckle used as a bump map: plaster, fabric, leather grain. */
export function grain(size: number, dots: number, radius: number, seed: number, repeat = 1) {
  const texture = canvasTexture(size, size, (g, w, h) => {
    const r = random(seed);
    g.fillStyle = "#808080";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < dots; i++) {
      const v = Math.floor(70 + r() * 120);
      g.fillStyle = `rgba(${v},${v},${v},0.55)`;
      g.beginPath();
      g.arc(r() * w, r() * h, radius * (0.4 + r()), 0, Math.PI * 2);
      g.fill();
    }
  }, false);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeat, repeat);
  return texture;
}

export function woodTexture(base: string, seed: number, planks: number) {
  return canvasTexture(1024, 1024, (g, w, h) => {
    const r = random(seed);
    const row = h / planks;
    for (let p = 0; p < planks; p++) {
      const y = p * row;
      g.fillStyle = base;
      g.fillRect(0, y, w, row);
      g.fillStyle = `rgba(${r() > 0.5 ? "255,225,190" : "40,18,4"},${0.04 + r() * 0.09})`;
      g.fillRect(0, y, w, row);
      for (let i = 0; i < 70; i++) {
        const gy = y + r() * row;
        const bend = (r() - 0.5) * 12;
        g.strokeStyle = `rgba(48,22,6,${0.04 + r() * 0.16})`;
        g.lineWidth = 0.5 + r() * 2.2;
        g.beginPath();
        g.moveTo(0, gy);
        g.bezierCurveTo(w * 0.3, gy + bend, w * 0.7, gy - bend, w, gy);
        g.stroke();
      }
      if (planks > 1) {
        g.fillStyle = "rgba(20,8,2,0.55)";
        g.fillRect(0, y, w, 2.5);
        g.fillRect(r() * w, y, 2.5, row);
      }
    }
  });
}

type MatOptions = Omit<THREE.MeshPhysicalMaterialParameters, "color">;

export function mat(color: THREE.ColorRepresentation, roughness = 0.6, extra: MatOptions = {}) {
  return new THREE.MeshPhysicalMaterial({ color, roughness, metalness: 0, ...extra });
}

export function metal(color: THREE.ColorRepresentation, roughness = 0.35) {
  return new THREE.MeshPhysicalMaterial({ color, roughness, metalness: 0.85 });
}

export function glow(color: THREE.ColorRepresentation, intensity: number) {
  return new THREE.MeshStandardMaterial({ color: "#000000", emissive: color, emissiveIntensity: intensity, roughness: 1 });
}

export function add<T extends THREE.Object3D>(parent: THREE.Object3D, child: T, position?: V3, rotation?: V3): T {
  if (position) child.position.set(...position);
  if (rotation) child.rotation.set(...rotation);
  parent.add(child);
  return child;
}

export function mesh(parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material, position?: V3, rotation?: V3) {
  const m = new THREE.Mesh(geometry, material);
  m.castShadow = m.receiveShadow = true;
  return add(parent, m, position, rotation);
}

/** Box with bevelled edges; `size` is [width, height, depth]. */
export function box(parent: THREE.Object3D, size: V3, material: THREE.Material, position?: V3, rotation?: V3, bevel = 0.03) {
  const r = Math.min(bevel, Math.min(...size) * 0.49);
  return mesh(parent, new RoundedBoxGeometry(size[0], size[1], size[2], 3, r), material, position, rotation);
}

export function cylinder(parent: THREE.Object3D, top: number, bottom: number, height: number, material: THREE.Material, position?: V3, rotation?: V3, segments = 40) {
  return mesh(parent, new THREE.CylinderGeometry(top, bottom, height, segments), material, position, rotation);
}

export function sphere(parent: THREE.Object3D, radius: number, material: THREE.Material, position?: V3, scale?: V3) {
  const m = mesh(parent, new THREE.SphereGeometry(radius, 32, 22), material, position);
  if (scale) m.scale.set(...scale);
  return m;
}

export function tube(parent: THREE.Object3D, points: V3[], radius: number, material: THREE.Material, segments = 48) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return mesh(parent, new THREE.TubeGeometry(curve, segments, radius, 10), material);
}

/** Solid of revolution from [radius, height] pairs: pots, mugs, saucers. */
export function lathe(parent: THREE.Object3D, profile: [number, number][], material: THREE.Material, position?: V3, segments = 56) {
  return mesh(parent, new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), segments), material, position);
}

export function roundedShape(width: number, height: number, radius: number) {
  const w = width / 2;
  const h = height / 2;
  const s = new THREE.Shape();
  s.moveTo(-w + radius, -h);
  s.lineTo(w - radius, -h);
  s.quadraticCurveTo(w, -h, w, -h + radius);
  s.lineTo(w, h - radius);
  s.quadraticCurveTo(w, h, w - radius, h);
  s.lineTo(-w + radius, h);
  s.quadraticCurveTo(-w, h, -w, h - radius);
  s.lineTo(-w, -h + radius);
  s.quadraticCurveTo(-w, -h, -w + radius, -h);
  return s;
}

/** A selectable object of the diorama. */
export function item(parent: THREE.Object3D, name: string, description: string) {
  const group = new THREE.Group();
  group.name = name;
  group.userData = { selectable: true, description };
  parent.add(group);
  return group;
}
