import * as THREE from "three";
import { add, box, canvasTexture, cylinder, glow, grain, item, lathe, mat, mesh, metal, random, sphere, tube, woodTexture, type V3 } from "./kit";
import { onTick } from "./live";

/** The open half of the room: window, sofa, coffee table, floor lamp, library wall, clock and floating dust. */

function sky(night: boolean) {
  return canvasTexture(512, 640, (g, w, h) => {
    const gradient = g.createLinearGradient(0, 0, 0, h);
    const stops = night ? ["#0a1430", "#1d2b52", "#46406b"] : ["#6fb2dd", "#b9dcea", "#fbe3c2"];
    stops.forEach((c, i) => gradient.addColorStop(i / 2, c));
    g.fillStyle = gradient;
    g.fillRect(0, 0, w, h);
    const r = random(night ? 5 : 8);
    if (night) {
      for (let i = 0; i < 130; i++) {
        g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.7})`;
        g.fillRect(r() * w, r() * h * 0.6, 2, 2);
      }
    }
    g.fillStyle = night ? "#f3efd8" : "#fff3c9";
    g.beginPath();
    g.arc(w * 0.74, h * 0.2, 34, 0, Math.PI * 2);
    g.fill();
    for (const [base, color] of [[0.72, night ? "#141c36" : "#8fa9b8"], [0.82, night ? "#0c1226" : "#56747f"]] as const) {
      for (let x = -20; x < w; ) {
        const bw = 40 + r() * 60;
        const top = h * base - r() * 110;
        g.fillStyle = color;
        g.fillRect(x, top, bw, h - top);
        for (let wy = top + 12; wy < h - 10; wy += 22) {
          for (let wx = x + 9; wx < x + bw - 9; wx += 17) {
            if (r() > (night ? 0.62 : 0.85)) {
              g.fillStyle = night ? "#ffd88a" : "#dcebf0";
              g.fillRect(wx, wy, 6, 9);
            }
          }
        }
        x += bw + 3;
      }
    }
  });
}

function windowWall(scene: THREE.Object3D) {
  const root = item(scene, "City window", "Tall window over the skyline. It follows the day and night setting.");
  root.position.set(4.9, 4.0, -2.97);
  const view = (night: boolean, z: number) => {
    const material = new THREE.MeshBasicMaterial({ map: sky(night), transparent: night, toneMapped: false });
    add(root, new THREE.Mesh(new THREE.PlaneGeometry(2.7, 3.2), material), [0, 0, z]);
    return material;
  };
  view(false, 0.005);
  const nightView = view(true, 0.012);
  onTick(root, (_, night) => {
    nightView.opacity = night;
  });
  const frame = mat("#f0e9dc", 0.45, { clearcoat: 0.4 });
  for (const y of [-1.67, 0.35, 1.67]) box(root, [2.95, y === 0.35 ? 0.07 : 0.14, 0.14], frame, [0, y, 0.06]);
  for (const x of [-1.41, 0, 1.41]) box(root, [x === 0 ? 0.07 : 0.14, 3.3, 0.14], frame, [x, 0, 0.06]);
  box(root, [3.2, 0.1, 0.36], frame, [0, -1.78, 0.14]);

  cylinder(root, 0.035, 0.035, 3.7, metal("#c9af6f"), [0, 1.98, 0.22], [0, 0, Math.PI / 2]);
  const linen = mat("#d9c7ac", 0.95, { side: THREE.DoubleSide, bumpMap: grain(256, 6000, 1, 41, 4), bumpScale: 0.8, sheen: 0.5 });
  for (const side of [-1, 1]) {
    const geometry = new THREE.PlaneGeometry(0.62, 5.8, 40, 24);
    const p = geometry.attributes.position;
    const rest = Float32Array.from(p.array);
    const fold = (time: number) => {
      for (let i = 0; i < p.count; i++) {
        const x = rest[i * 3], y = rest[i * 3 + 1];
        const loose = (2.9 - y) / 5.8;
        p.setZ(i, Math.sin(x * 34) * 0.055 + Math.sin(time * 0.9 + y * 1.3 + side) * 0.05 * loose);
      }
      p.needsUpdate = true;
      geometry.computeVertexNormals();
    };
    fold(0);
    const curtain = mesh(root, geometry, linen, [1.68 * side, -0.95, 0.24]);
    onTick(curtain, fold);
  }
}

function sofa(scene: THREE.Object3D) {
  const root = item(scene, "Sofa", "Deep three-seat sofa in SynQ teal bouclé with gold and ivory cushions.");
  root.position.set(4.9, 0, -2.05);
  const fabric = mat("#2b6272", 0.95, { bumpMap: grain(256, 7000, 1.4, 17, 4), bumpScale: 1.6, sheen: 0.7, sheenColor: new THREE.Color("#8fc3cc") });
  box(root, [3.5, 0.5, 1.5], fabric, [0, 0.45, 0], undefined, 0.16);
  for (const x of [-0.98, 0, 0.98]) {
    box(root, [0.95, 0.3, 1.14], fabric, [x, 0.83, 0.14], undefined, 0.14);
    box(root, [0.95, 0.95, 0.34], fabric, [x, 1.4, -0.45], [-0.14, 0, 0], 0.17);
  }
  for (const x of [-1.66, 1.66]) box(root, [0.36, 0.85, 1.55], fabric, [x, 0.85, 0], undefined, 0.17);
  for (const [x, color, tilt] of [[-1.15, "#c9af6f", 0.25], [1.12, "#efe6d4", -0.2]] as const) {
    box(root, [0.68, 0.62, 0.24], mat(color, 0.9, { bumpMap: grain(128, 2000, 1.2, 9, 2), bumpScale: 1.4 }), [x, 1.3, -0.14], [-0.2, tilt, tilt * 0.6], 0.12);
  }
  for (const x of [-1.6, 1.6]) for (const z of [-0.6, 0.6]) cylinder(root, 0.055, 0.035, 0.22, mat("#5a3822", 0.4), [x, 0.11, z]);
}

function coffeeCorner(scene: THREE.Object3D) {
  const rug = item(scene, "Lounge rug", "Soft woven rug with a gold border.");
  const weave = canvasTexture(1024, 768, (g, w, h) => {
    g.fillStyle = "#e7ddca";
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "#c9af6f";
    g.lineWidth = 16;
    g.strokeRect(34, 34, w - 68, h - 68);
    g.strokeStyle = "#2b7080";
    g.lineWidth = 6;
    for (let i = 0; i < 9; i++) {
      g.beginPath();
      for (let x = 70; x <= w - 70; x += 40) g.lineTo(x, 110 + i * 68 + (((x - 70) / 40) % 2) * 26);
      g.stroke();
    }
  });
  box(rug, [4.0, 0.04, 3.2], mat("#ffffff", 1, { map: weave, bumpMap: grain(512, 12000, 1.4, 61, 2), bumpScale: 2 }), [4.8, 0.02, 0.1], undefined, 0.015);

  const table = item(scene, "Coffee table", "Round oak table with a book, a candle and a teapot.");
  table.position.set(4.85, 0, 0.3);
  const oak = mat("#ffffff", 0.35, { map: woodTexture("#b98450", 52, 4), clearcoat: 0.5 });
  cylinder(table, 0.95, 0.92, 0.11, oak, [0, 0.8, 0], undefined, 72);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.5;
    tube(table, [[Math.cos(a) * 0.55, 0.76, Math.sin(a) * 0.55], [Math.cos(a) * 0.72, 0.02, Math.sin(a) * 0.72]], 0.038, metal("#c9af6f"), 4);
  }
  box(table, [0.6, 0.07, 0.44], mat("#8a4b52", 0.7), [-0.25, 0.89, 0.12], [0, 0.35, 0]);
  box(table, [0.55, 0.05, 0.4], mat("#efe6d4", 0.8), [-0.25, 0.95, 0.12], [0, 0.2, 0]);
  const ceramic = mat("#27596a", 0.2, { clearcoat: 1 });
  sphere(table, 0.2, ceramic, [0.3, 1.01, -0.18], [1, 0.82, 1]);
  sphere(table, 0.04, metal("#c9af6f"), [0.3, 1.19, -0.18]);
  tube(table, [[0.47, 0.99, -0.18], [0.6, 1.04, -0.18], [0.66, 1.15, -0.18]], 0.028, ceramic, 16);
  mesh(table, new THREE.TorusGeometry(0.11, 0.025, 10, 30), ceramic, [0.1, 1.03, -0.18]);
  cylinder(table, 0.085, 0.085, 0.18, mat("#f3eadc", 0.5, { transmission: 0.25, thickness: 0.2 }), [0.25, 0.945, 0.38]);
  const flame = sphere(table, 0.028, glow("#ffb347", 4), [0.25, 1.085, 0.38], [1, 1.8, 1]);
  flame.castShadow = false;
  const light = add(table, new THREE.PointLight("#ffa04d", 0.8, 3, 2), [0.25, 1.25, 0.38]);
  onTick(flame, (t, night) => {
    const flicker = 0.85 + Math.sin(t * 11) * 0.09 + Math.sin(t * 27.3) * 0.06;
    flame.scale.set(1, 1.8 * flicker, 1);
    light.intensity = (0.4 + night * 1.4) * flicker;
  });

  const pouf = item(scene, "Pouf", "Knitted floor pouf for a slower moment.");
  pouf.position.set(4.35, 0, 3.15);
  lathe(pouf, [[0, 0], [0.55, 0], [0.75, 0.15], [0.76, 0.4], [0.62, 0.6], [0.3, 0.66], [0, 0.66]], mat("#c98d63", 0.95, { bumpMap: grain(256, 1600, 5, 33, 3), bumpScale: 5, sheen: 0.6 }));
}

function floorLamp(scene: THREE.Object3D) {
  const root = item(scene, "Floor lamp", "Arc lamp with a linen shade. Click it to switch it on or off.");
  root.position.set(6.55, 0, -0.95);
  const brass = metal("#b89a5a", 0.28);
  cylinder(root, 0.36, 0.4, 0.09, mat("#1c2126", 0.3, { clearcoat: 1 }), [0, 0.045, 0]);
  tube(root, [[0, 0.08, 0], [0.04, 2.4, 0], [-0.18, 3.55, 0.05], [-0.8, 3.85, 0.15], [-1.3, 3.5, 0.25]], 0.035, brass, 64);
  const shade = mat("#efe2c6", 0.8, { side: THREE.DoubleSide, emissive: "#ffca7a", emissiveIntensity: 0.3 });
  mesh(root, new THREE.CylinderGeometry(0.22, 0.46, 0.45, 48, 1, true), shade, [-1.3, 3.27, 0.25]);
  const bulb = sphere(root, 0.11, glow("#ffd9a0", 3), [-1.3, 3.18, 0.25]);
  bulb.castShadow = false;
  const light = add(root, new THREE.PointLight("#ffc27a", 6, 7, 1.7), [-1.3, 3.0, 0.25]);
  let on = true;
  root.userData.toggle = () => {
    on = !on;
  };
  onTick(root, (_, night) => {
    light.intensity = on ? 2.5 + night * 7 : 0;
    shade.emissiveIntensity = on ? 0.2 + night * 0.35 : 0;
    bulb.visible = on;
  });
}

function library(scene: THREE.Object3D) {
  const root = item(scene, "Library", "Open oak shelving with books, ceramics and a globe.");
  root.position.set(-2.63, 0, 4.35);
  const oak = mat("#ffffff", 0.45, { map: woodTexture("#8b5a34", 77, 3), clearcoat: 0.35 });
  for (const z of [-1.2, 0, 1.2]) box(root, [0.68, 3.5, 0.09], oak, [0, 1.75, z]);
  for (const y of [0.18, 1.05, 1.92, 2.79, 3.5]) box(root, [0.7, 0.09, 2.5], oak, [0, y, 0]);
  const r = random(91);
  const covers = ["#2b7080", "#c9af6f", "#8a4b52", "#1d4e63", "#e8dfce", "#7fb0ae", "#3c3f66"].map((c) => mat(c, 0.7));
  for (const y of [0.225, 1.095, 1.965, 2.835]) {
    for (const bay of [-0.6, 0.6]) {
      if (r() > 0.76) {
        lathe(root, [[0, 0], [0.13, 0], [0.22, 0.16], [0.17, 0.34], [0.07, 0.4], [0.09, 0.5], [0, 0.5]], mat("#d8c4a4", 0.3, { clearcoat: 0.8 }), [0, y, bay]);
        continue;
      }
      let z = bay - 0.5;
      const end = bay - 0.1 + r() * 0.6;
      while (z < end) {
        const thick = 0.07 + r() * 0.08;
        const height = 0.45 + r() * 0.26;
        box(root, [0.46, height, thick - 0.008], covers[Math.floor(r() * covers.length)], [0.02, y + height / 2, z + thick / 2], undefined, 0.012);
        z += thick;
      }
    }
  }
  sphere(root, 0.26, mat("#2b7080", 0.3, { clearcoat: 1, bumpMap: grain(256, 500, 9, 3), bumpScale: 3 }), [0, 3.88, 0.55]);
  mesh(root, new THREE.TorusGeometry(0.29, 0.018, 8, 48, Math.PI * 1.2), metal("#c9af6f"), [0, 3.88, 0.55], [0, Math.PI / 2, -0.6]);
}

function clock(scene: THREE.Object3D) {
  const root = item(scene, "Wall clock", "A working clock: it shows your local time.");
  root.position.set(-2.95, 5.35, 3.55);
  root.rotation.y = Math.PI / 2;
  cylinder(root, 0.66, 0.66, 0.09, mat("#f5efe2", 0.5), [0, 0, 0], [Math.PI / 2, 0, 0], 64);
  mesh(root, new THREE.TorusGeometry(0.66, 0.05, 16, 72), metal("#c9af6f"), [0, 0, 0.045]);
  const ink = mat("#123a49", 0.5);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    box(root, [0.022, i % 3 ? 0.06 : 0.12, 0.012], ink, [Math.sin(a) * 0.53, Math.cos(a) * 0.53, 0.052], [0, 0, -a], 0.004);
  }
  const hand = (length: number, width: number, z: number, material: THREE.Material) => {
    const pivot = add(root, new THREE.Group(), [0, 0, z]);
    box(pivot, [width, length, 0.012], material, [0, length / 2 - 0.06, 0], undefined, 0.005);
    return pivot;
  };
  const hours = hand(0.38, 0.045, 0.065, ink);
  const minutes = hand(0.52, 0.03, 0.08, ink);
  const seconds = hand(0.56, 0.012, 0.095, mat("#c46a4a", 0.4));
  cylinder(root, 0.035, 0.035, 0.06, metal("#c9af6f"), [0, 0, 0.09], [Math.PI / 2, 0, 0]);
  const set = () => {
    const d = new Date();
    const s = d.getSeconds();
    const m = d.getMinutes() + s / 60;
    seconds.rotation.z = -(s / 60) * Math.PI * 2;
    minutes.rotation.z = -(m / 60) * Math.PI * 2;
    hours.rotation.z = -(((d.getHours() % 12) + m / 60) / 12) * Math.PI * 2;
  };
  set();
  onTick(root, set);
}

/** Soft points drifting in the air: dust in the light, or steam when `rise` is set. */
export function motes(parent: THREE.Object3D, count: number, origin: V3, spread: V3, size: number, opacity: number, rise: boolean, seed: number) {
  const r = random(seed);
  const seeds = Array.from({ length: count }, () => [r() - 0.5, r(), r() - 0.5, r() * Math.PI * 2]);
  const positions = new Float32Array(count * 3);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const dot = canvasTexture(64, 64, (g) => {
    const gradient = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, "rgba(255,246,230,1)");
    gradient.addColorStop(1, "rgba(255,246,230,0)");
    g.fillStyle = gradient;
    g.fillRect(0, 0, 64, 64);
  });
  const points = new THREE.Points(geometry, new THREE.PointsMaterial({ map: dot, size, transparent: true, opacity, depthWrite: false }));
  points.raycast = () => undefined; // never steals a click from the objects behind
  points.frustumCulled = false;
  const move = (t: number) => {
    seeds.forEach(([x, y, z, phase], i) => {
      const h = rise ? (y + t * 0.22) % 1 : y;
      positions.set([
        origin[0] + x * spread[0] * (rise ? 0.4 + h : 1) + Math.sin(t * 0.5 + phase) * (rise ? 0.04 * h : 0.15),
        origin[1] + h * spread[1] + (rise ? 0 : Math.sin(t * 0.3 + phase) * 0.12),
        origin[2] + z * spread[2] * (rise ? 0.4 + h : 1) + Math.cos(t * 0.4 + phase) * (rise ? 0.04 * h : 0.15),
      ], i * 3);
    });
    geometry.attributes.position.needsUpdate = true;
  };
  move(0);
  parent.add(points);
  onTick(points, move);
}

export function lounge(model: THREE.Object3D) {
  windowWall(model);
  sofa(model);
  coffeeCorner(model);
  floorLamp(model);
  library(model);
  clock(model);
  motes(model, 220, [2, 0.4, 1], [9, 5.5, 7], 0.045, 0.5, false, 12);
  motes(model, 26, [2.36, 2.43, -1.6], [0.2, 0.8, 0.2], 0.13, 0.22, true, 4);
}
