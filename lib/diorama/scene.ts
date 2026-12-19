import * as THREE from "three";
import { RectAreaLightUniformsLib } from "three/examples/jsm/lights/RectAreaLightUniformsLib.js";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { seatDeveloper } from "./avatar";
import { chair } from "./chair";
import { onTick } from "./live";
import { lounge } from "./lounge";
import { add, box, canvasTexture, cylinder, glow, grain, item, lathe, mat, mesh, metal, random, roundedShape, sphere, tube, woodTexture, type V3 } from "./kit";

/**
 * The SynQ developer diorama. Units: 1 unit is about 37 cm; the floor is 6 x 6, centred, at y = 0. The two walls are at
 * x = -3 (shelf and posters) and z = -3 (sign), the open sides face the default camera.
 */

export type DioramaAssets = { logoSvg: string; logoImage: HTMLImageElement; marks: { synq: HTMLImageElement; lumina: HTMLImageElement; mira: HTMLImageElement }; font: string; avatar: THREE.Group };

const DESK_Y = 2.0;

/* ---------- architecture ---------- */

function slab(parent: THREE.Object3D, width: number, depth: number, radius: number, height: number, top: number, material: THREE.Material) {
  const geometry = new THREE.ExtrudeGeometry(roundedShape(width - 0.12, depth - 0.12, radius), { depth: height - 0.06, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.03, bevelSegments: 4, curveSegments: 16 });
  geometry.rotateX(-Math.PI / 2);
  return mesh(parent, geometry, material, [1.95, top - height + 0.03, 1.45]);
}

function platform(scene: THREE.Object3D) {
  const root = item(scene, "Display platform", "Lacquered collectible base in SynQ deep teal with a brushed gold inlay.");
  const lacquer = mat("#0f3f52", 0.32, { clearcoat: 1, clearcoatRoughness: 0.25, bumpMap: grain(256, 2500, 1, 4, 3), bumpScale: 0.15 });
  slab(root, 10.86, 9.86, 0.6, 0.09, -0.02, metal("#c9af6f", 0.28));
  slab(root, 10.96, 9.96, 0.65, 0.8, -0.11, lacquer);
  slab(root, 11.0, 10.0, 0.67, 0.08, -0.91, metal("#c9af6f", 0.3));
  slab(root, 10.74, 9.74, 0.6, 0.16, -0.99, mat("#0a2b39", 0.5));
  const floor = mat("#ffffff", 0.48, { map: woodTexture("#9a6a45", 12, 16), clearcoat: 0.35, clearcoatRoughness: 0.4 });
  box(root, [10.5, 0.1, 9.5], floor, [1.95, -0.05, 1.45], undefined, 0.02);
}

function walls(scene: THREE.Object3D) {
  const root = item(scene, "Room corner", "Two plastered walls with timber skirting and capped edges.");
  const plaster = mat("#b9a797", 0.92, { bumpMap: grain(512, 9000, 1.6, 2, 3), bumpScale: 1.1 });
  const cap = mat("#efe6da", 0.6);
  const skirt = mat("#ffffff", 0.45, { map: woodTexture("#6e442a", 4, 1) });
  const h = 7.0;
  box(root, [0.3, h, 9.3], plaster, [-3.15, h / 2, 1.35], undefined, 0.04);
  box(root, [10.0, h, 0.3], plaster, [2.0, h / 2, -3.15], undefined, 0.04);
  box(root, [0.36, 0.09, 9.36], cap, [-3.15, h + 0.03, 1.35]);
  box(root, [10.03, 0.09, 0.36], cap, [2.04, h + 0.03, -3.15]);
  box(root, [0.07, 0.2, 9.0], skirt, [-2.965, 0.1, 1.5], undefined, 0.015);
  box(root, [9.93, 0.2, 0.07], skirt, [2.035, 0.1, -2.965], undefined, 0.015);
}

function ledStrips(scene: THREE.Object3D) {
  const root = item(scene, "LED strips", "Ambient light strips. Click them to change the colour.");
  const led = glow("#9d4dff", 3.2);
  const rail = metal("#2a2d34");
  box(root, [0.06, 0.07, 6.0], rail, [-2.91, 0.235, 0.0]);
  box(root, [0.035, 0.035, 5.9], led, [-2.875, 0.245, 0.0]);
  box(root, [9.7, 0.07, 0.06], rail, [2.1, 0.235, -2.91]);
  box(root, [9.6, 0.035, 0.035], led, [2.1, 0.245, -2.875]);

  RectAreaLightUniformsLib.init();
  const strips = (
    [
      [6.0, 0.3, 11, [-2.75, 0.45, 0], [-2.2, 0, 0]],
      [9.6, 0.3, 9, [2.1, 0.45, -2.75], [2.1, 0, -2.2]],
    ] as const
  ).map(([width, height, power, position, target]) => {
    const light = new THREE.RectAreaLight("#8f3dff", power, width, height);
    light.position.set(position[0], position[1], position[2]);
    light.lookAt(target[0], target[1], target[2]);
    scene.add(light);
    return { light, power };
  });
  const colors = ["#8f3dff", "#2fc4c9", "#ffab45", "#ff5c8a"];
  let index = 0;
  root.userData.toggle = () => {
    index = (index + 1) % colors.length;
    led.emissive.set(colors[index]);
    for (const { light } of strips) light.color.set(colors[index]);
  };
  led.emissive.set(colors[0]);
  onTick(root, (t, night) => {
    const pulse = 0.92 + Math.sin(t * 1.4) * 0.08;
    led.emissiveIntensity = (2.4 + night * 1.2) * pulse;
    for (const { light, power } of strips) light.intensity = power * (0.7 + night * 0.7) * pulse;
  });
}

function rug(scene: THREE.Object3D) {
  const root = item(scene, "Rug", "Hand-tufted round rug with concentric SynQ teal and gold rings.");
  const texture = canvasTexture(1024, 1024, (g) => {
    const rings: [number, string][] = [[512, "#173f4f"], [470, "#c9af6f"], [452, "#1d5466"], [360, "#8a3f46"], [290, "#232b42"], [200, "#2b7080"], [130, "#e6d5aa"], [115, "#173f4f"]];
    for (const [r, color] of rings) {
      g.fillStyle = color;
      g.beginPath();
      g.arc(512, 512, r, 0, Math.PI * 2);
      g.fill();
    }
    const r = random(31);
    for (let i = 0; i < 16000; i++) {
      g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.09)" : "rgba(0,0,0,0.14)";
      g.fillRect(r() * 1024, r() * 1024, 2, 5);
    }
  });
  const pile = mat("#ffffff", 1, { map: texture, bumpMap: grain(512, 12000, 1.4, 6, 2), bumpScale: 2 });
  const side = mat("#173f4f", 1);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 1.87, 0.035, 72), [side, pile, side]);
  disc.receiveShadow = true;
  add(root, disc, [-0.45, 0.018, 0.1]);
}

/* ---------- desk ---------- */

function desk(scene: THREE.Object3D) {
  const root = item(scene, "Desk", "Solid walnut top on powder-coated steel legs, with cable tray.");
  const top = mat("#ffffff", 0.36, { map: woodTexture("#9a6236", 7, 5), clearcoat: 0.5, clearcoatRoughness: 0.3 });
  const steel = metal("#23282c", 0.45);
  box(root, [4.15, 0.17, 1.85], top, [0.75, DESK_Y - 0.085, -2.02], undefined, 0.04);
  for (const x of [-1.15, 2.65]) {
    for (const z of [-2.75, -1.27]) {
      box(root, [0.11, 1.83, 0.11], steel, [x, 0.92, z]);
      cylinder(root, 0.075, 0.085, 0.05, mat("#0e1012", 0.6), [x, 0.025, z]);
    }
    box(root, [0.09, 0.09, 1.48], steel, [x, 1.78, -2.01]);
  }
  box(root, [3.8, 0.09, 0.09], steel, [0.75, 1.78, -2.75]);
  box(root, [2.4, 0.06, 0.3], steel, [0.75, 1.55, -2.66]);
  tube(root, [[0.9, 1.93, -2.93], [0.95, 1.4, -2.82], [1.5, 0.9, -2.85], [1.9, 0.25, -2.8]], 0.018, mat("#111214", 0.5));
}

function drawCode(font: string, typed: number) {
  return (g: CanvasRenderingContext2D, w: number, h: number) => {
    g.fillStyle = "#0b2430";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#123542";
    g.fillRect(0, 0, w, 54);
    g.fillRect(0, 54, 190, h);
    ["#e58a7d", "#e6c36a", "#7fb08a"].forEach((c, i) => {
      g.fillStyle = c;
      g.beginPath();
      g.arc(28 + i * 30, 27, 9, 0, Math.PI * 2);
      g.fill();
    });
    g.font = `600 22px ${font}`;
    g.fillStyle = "#cfe6e4";
    g.fillText("check-in.ts  —  SynQ", 140, 35);
    g.font = `18px ${font}`;
    ["app", "components", "  journal", "  mood", "features", "  lumina", "  mira", "lib", "  care-paths", "public"].forEach((n, i) => {
      g.fillStyle = i === 5 ? "#e6d5aa" : "#85a9ae";
      g.fillText(n, 24, 96 + i * 36);
    });
    const code: [number, [string, string][]][] = [
      [0, [["#c99bd6", "export async function "], ["#8fd0c8", "dailyCheckIn"], ["#d8e6e8", "(patient) {"]]],
      [1, [["#c99bd6", "const "], ["#d8e6e8", "mood = "], ["#c99bd6", "await "], ["#8fd0c8", "lumina.listen"], ["#d8e6e8", "();"]]],
      [1, [["#c99bd6", "const "], ["#d8e6e8", "sleep = "], ["#c99bd6", "await "], ["#8fd0c8", "journal.sleep"], ["#d8e6e8", "();"]]],
      [1, [["#6f929a", "// small steps, shared with the care team"]]],
      [1, [["#c99bd6", "if "], ["#d8e6e8", "(mood.needsSupport) {"]]],
      [2, [["#c99bd6", "await "], ["#8fd0c8", "clinic.notify"], ["#d8e6e8", "(patient, {"]]],
      [3, [["#d8e6e8", "consent: "], ["#e6c36a", "true"], ["#d8e6e8", ","]]],
      [3, [["#d8e6e8", "note: "], ["#a8d49a", "\"Reach out today\""], ["#d8e6e8", ","]]],
      [2, [["#d8e6e8", "});"]]],
      [1, [["#d8e6e8", "}"]]],
      [1, [["#c99bd6", "return "], ["#d8e6e8", "{ mood, sleep, calm: "], ["#e6c36a", "true "], ["#d8e6e8", "};"]]],
      [0, [["#d8e6e8", "}"]]],
    ];
    g.font = "24px ui-monospace, Consolas, monospace";
    let budget = typed;
    code.forEach(([indent, parts], i) => {
      if (budget <= 0) return;
      const y = 110 + i * 42;
      g.fillStyle = "#48707a";
      g.fillText(String(i + 1).padStart(2, " "), 210, y);
      let x = 266 + indent * 30;
      for (const [color, text] of parts) {
        g.fillStyle = color;
        const shown = text.slice(0, Math.max(0, budget));
        budget -= text.length;
        g.fillText(shown, x, y);
        x += g.measureText(shown).width;
      }
      if (budget <= 0) {
        g.fillStyle = "#e6d5aa";
        g.fillRect(x + 2, y - 20, 11, 24);
      }
    });
    g.fillStyle = "#2b7080";
    g.fillRect(0, h - 34, w, 34);
  };
}

function laptop(scene: THREE.Object3D, font: string) {
  const root = item(scene, "Laptop", "Aluminium laptop with a full keyboard, trackpad and SynQ code on screen.");
  root.position.set(0.48, DESK_Y, -1.72);
  root.rotation.y = -0.1;
  const alu = metal("#a9b0b5", 0.3);
  const dark = mat("#15191d", 0.55);
  box(root, [1.82, 0.09, 1.16], alu, [0, 0.045, 0], undefined, 0.035);
  box(root, [1.6, 0.012, 0.64], mat("#2b3035", 0.5), [0, 0.092, -0.17], undefined, 0.005);
  const key = mat("#101316", 0.48, { clearcoat: 0.3 });
  const rows = [14, 14, 13, 12, 9];
  rows.forEach((count, row) => {
    const width = 1.54 / count;
    for (let i = 0; i < count; i++) {
      const space = row === 4 && i === 4;
      if (row === 4 && (i === 3 || i === 5)) continue;
      box(root, [space ? width * 2.6 : width - 0.018, 0.022, 0.098], key, [-0.77 + width * (i + 0.5), 0.104, -0.42 + row * 0.122], undefined, 0.008);
    }
  });
  box(root, [0.62, 0.008, 0.34], metal("#8f979d", 0.22), [0, 0.092, 0.34], undefined, 0.003);

  const lid = add(root, new THREE.Group(), [0, 0.09, -0.57], [-0.2, 0, 0]);
  box(lid, [1.82, 1.2, 0.055], alu, [0, 0.6, -0.02], undefined, 0.025);
  box(lid, [1.76, 1.14, 0.012], dark, [0, 0.6, 0.008], undefined, 0.004);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.68, 1.05), new THREE.MeshBasicMaterial({ map: canvasTexture(1024, 660, drawCode(font, 1000)), toneMapped: false, color: "#d5dcde" }));
  const texture = (screen.material as THREE.MeshBasicMaterial).map as THREE.CanvasTexture;
  const canvas = texture.image as HTMLCanvasElement;
  let last = -1;
  onTick(screen, (t) => {
    const typed = Math.floor((t * 14) % 520);
    if (typed === last || Math.floor(t * 10) % 2) return;
    last = typed;
    drawCode(font, typed)(canvas.getContext("2d")!, canvas.width, canvas.height);
    texture.needsUpdate = true;
  });
  add(lid, screen, [0, 0.61, 0.0155]);
  sphere(lid, 0.011, mat("#223a48", 0.1), [0, 1.155, 0.012]);
  cylinder(root, 0.028, 0.028, 1.4, metal("#5d656b"), [0, 0.092, -0.575], [0, 0, Math.PI / 2]);
}

function deskItems(scene: THREE.Object3D) {
  const mouse = item(scene, "Mouse", "Wireless mouse with a gold scroll wheel.");
  mouse.position.set(1.83, DESK_Y, -1.42);
  mouse.rotation.y = -0.25;
  box(mouse, [0.62, 0.02, 0.56], mat("#1d4e63", 0.95, { bumpMap: grain(128, 1500, 1, 3, 2) }), [0, 0.01, 0]);
  sphere(mouse, 0.15, mat("#e9e6e0", 0.3, { clearcoat: 1 }), [0, 0.055, 0], [0.85, 0.55, 1.3]);
  cylinder(mouse, 0.035, 0.035, 0.03, metal("#c9af6f"), [0, 0.128, -0.08], [0, 0, Math.PI / 2], 24);
  box(mouse, [0.006, 0.01, 0.17], mat("#8d9497"), [0, 0.135, -0.11]);

  const cup = item(scene, "Matcha latte", "Glazed ceramic mug on a cork coaster, latte art included.");
  cup.position.set(2.36, DESK_Y, -1.6);
  cylinder(cup, 0.27, 0.28, 0.045, mat("#a5713f", 0.95, { bumpMap: grain(128, 900, 2, 7), bumpScale: 2 }), [0, 0.022, 0]);
  const ceramic = mat("#e8dfd0", 0.18, { clearcoat: 1, clearcoatRoughness: 0.1, side: THREE.DoubleSide });
  lathe(cup, [[0, 0.05], [0.15, 0.05], [0.185, 0.09], [0.2, 0.42], [0.19, 0.44], [0.175, 0.42], [0.165, 0.11], [0, 0.1]], ceramic);
  mesh(cup, new THREE.TorusGeometry(0.11, 0.032, 14, 32, Math.PI * 1.15), ceramic, [0.19, 0.25, 0], [0, 0, -Math.PI * 0.58]);
  const latte = canvasTexture(256, 256, (g) => {
    g.fillStyle = "#7f9a4b";
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = "#dfe6c3";
    for (let i = 0; i < 5; i++) {
      g.beginPath();
      g.ellipse(128, 75 + i * 27, 62 - i * 9, 17, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.fillRect(124, 60, 8, 150);
  });
  mesh(cup, new THREE.CircleGeometry(0.175, 40), mat("#ffffff", 0.35, { map: latte }), [0, 0.39, 0], [-Math.PI / 2, 0, 0]);

  const phones = item(scene, "Headphones", "Over-ear headphones resting behind the keyboard.");
  phones.position.set(-0.76, DESK_Y, -1.9);
  phones.rotation.y = 0.5;
  const shell = mat("#1b2228", 0.35, { clearcoat: 0.6 });
  for (const x of [-0.24, 0.24]) {
    cylinder(phones, 0.19, 0.19, 0.13, shell, [x, 0.08, 0]);
    mesh(phones, new THREE.TorusGeometry(0.13, 0.045, 14, 32), mat("#31404a", 0.9), [x, 0.16, 0], [Math.PI / 2, 0, 0]);
    cylinder(phones, 0.06, 0.06, 0.02, metal("#c9af6f"), [x, 0.012, 0]);
  }
  tube(phones, [[-0.3, 0.13, -0.08], [-0.22, 0.14, -0.4], [0, 0.14, -0.48], [0.22, 0.14, -0.4], [0.3, 0.13, -0.08]], 0.035, shell);

  const note = item(scene, "Notebook and pen", "Daily check-in notebook with an elastic band and a brass pen.");
  note.position.set(1.95, DESK_Y, -2.18);
  note.rotation.y = 0.22;
  box(note, [0.55, 0.035, 0.72], mat("#2b7080", 0.7), [0, 0.018, 0]);
  box(note, [0.52, 0.05, 0.69], mat("#efe8da", 0.9), [0.008, 0.06, 0]);
  box(note, [0.55, 0.025, 0.72], mat("#2b7080", 0.7), [0, 0.097, 0]);
  box(note, [0.03, 0.01, 0.73], mat("#c9af6f", 0.6), [0.17, 0.113, 0]);
  cylinder(note, 0.022, 0.022, 0.62, metal("#c9af6f"), [-0.08, 0.135, 0], [Math.PI / 2, 0, 0.15]);
}

/* ---------- plants ---------- */

function leafGeometry(length: number, width: number) {
  const g = new THREE.PlaneGeometry(1, 1, 8, 14);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) * 2; // -1..1 across the leaf
    const t = p.getY(i) + 0.5; // 0..1 along the leaf
    const w = Math.sin(Math.PI * Math.min(0.97, t * 0.9 + 0.05)) * width * 0.5;
    p.setXYZ(i, u * w, t * length, u * u * w * 0.55 - t * t * length * 0.28);
  }
  g.computeVertexNormals();
  return g;
}

export function plant(scene: THREE.Object3D, name: string, position: V3, scale: number, leaves: number, potColor: string, seed: number) {
  const root = item(scene, name, "Leafy plant in a glazed pot: each leaf is individually shaped.");
  root.position.set(...position);
  root.scale.setScalar(scale);
  const r = random(seed);
  const pot = mat(potColor, 0.4, { clearcoat: 0.6, clearcoatRoughness: 0.35, bumpMap: grain(128, 1200, 1, seed), bumpScale: 0.6 });
  lathe(root, [[0, 0], [0.19, 0], [0.22, 0.03], [0.29, 0.4], [0.315, 0.41], [0.315, 0.46], [0.27, 0.46], [0.25, 0.4], [0, 0.4]], pot);
  mesh(root, new THREE.TorusGeometry(0.245, 0.008, 8, 48), metal("#c9af6f"), [0, 0.19, 0], [Math.PI / 2, 0, 0]);
  cylinder(root, 0.255, 0.25, 0.03, mat("#3a271b", 1, { bumpMap: grain(128, 700, 4, seed + 1), bumpScale: 4 }), [0, 0.4, 0]);
  const greens = ["#3f7a4a", "#2f6b47", "#58925a", "#2d6f66"].map((c) => mat(c, 0.55, { side: THREE.DoubleSide, sheen: 0.4, sheenColor: new THREE.Color("#b9e0a0") }));
  const stem = mat("#4b6b38", 0.7);
  for (let i = 0; i < leaves; i++) {
    const a = i * 2.39996 + r() * 0.3;
    const t = i / leaves;
    const reach = 0.06 + (1 - t) * 0.17;
    const top: V3 = [Math.cos(a) * reach, 0.56 + t * 0.55 + r() * 0.08, Math.sin(a) * reach];
    tube(root, [[0, 0.4, 0], [top[0] * 0.3, (top[1] + 0.4) / 2, top[2] * 0.3], top], 0.011, stem, 12);
    const leaf = mesh(root, leafGeometry(0.3 + r() * 0.16, 0.17 + r() * 0.07), greens[i % greens.length], top);
    leaf.rotation.set(0.35 + (1 - t) * 0.75, -a + Math.PI / 2, 0, "YXZ");
    const rest = leaf.rotation.x;
    onTick(leaf, (time) => {
      leaf.rotation.x = rest + Math.sin(time * 1.1 + i * 1.7 + seed) * 0.035;
    });
    add(leaf, new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.006, 0.24, 6), stem), [0, 0.12, -0.012], [-0.08, 0, 0]);
  }
}

/* ---------- walls: sign, posters, shelf ---------- */

/** The official SVG extruded into real relief; the artwork itself is the colour map, so gradients stay as designed. */
function logoRelief(svg: string, image: HTMLImageElement, width: number) {
  // SVGLoader cannot resolve gradient fills and only the outlines are needed here: colour comes from the raster.
  const data = new SVGLoader().parse(svg.replace(/url\(#[^)]*\)/g, "#000"));
  const viewW = Number(/<svg[^>]*\bwidth="([\d.]+)"/.exec(svg)?.[1] ?? 2368);
  const viewH = Number(/<svg[^>]*\bheight="([\d.]+)"/.exec(svg)?.[1] ?? 1776);
  const texture = canvasTexture(2048, Math.round((2048 * viewH) / viewW), (g, w, h) => g.drawImage(image, 0, 0, w, h));

  const shapes: THREE.Shape[] = [];
  for (const path of data.paths) {
    const style = path.userData?.style as { fill?: string } | undefined;
    if (!style?.fill || style.fill === "none" || /^(#fff(fff)?|white|rgb\(\s*25[0-5]\s*,\s*25[0-5]\s*,\s*25[0-5]\s*\))$/i.test(style.fill)) continue;
    shapes.push(...SVGLoader.createShapes(path));
  }
  const geometry = new THREE.ExtrudeGeometry(shapes, { depth: 26, bevelEnabled: false, curveSegments: 8 });
  const p = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / viewW, 1 - p.getY(i) / viewH);
  geometry.computeBoundingBox();
  const b = geometry.boundingBox!;
  const scale = width / (b.max.x - b.min.x);
  geometry.translate(-(b.min.x + b.max.x) / 2, -(b.min.y + b.max.y) / 2, 0);
  geometry.scale(scale, -scale, scale);
  geometry.computeVertexNormals();
  const face = new THREE.MeshStandardMaterial({ map: texture, emissiveMap: texture, emissive: "#ffffff", emissiveIntensity: 0.12, roughness: 0.4, side: THREE.DoubleSide });
  const side = new THREE.MeshStandardMaterial({ map: texture, color: "#8a8a8a", roughness: 0.4, metalness: 0.4, side: THREE.DoubleSide });
  return new THREE.Mesh(geometry, [face, side]);
}

function sign(scene: THREE.Object3D, assets: DioramaAssets) {
  const root = item(scene, "SynQ illuminated sign", "The official SynQ logo in raised relief on a warm backlit panel.");
  root.position.set(0.95, 5.0, -2.9);
  const panel = (w: number, h: number, depth: number, radius: number, material: THREE.Material, z: number) => {
    const g = new THREE.ExtrudeGeometry(roundedShape(w, h, radius), { depth, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 3, curveSegments: 14 });
    return mesh(root, g, material, [0, 0, z]);
  };
  panel(3.0, 2.55, 0.1, 0.26, mat("#123a49", 0.35, { clearcoat: 1 }), -0.05);
  panel(2.86, 2.41, 0.02, 0.21, glow("#ff9a3c", 1.25), 0.065);
  panel(2.68, 2.23, 0.04, 0.17, new THREE.MeshStandardMaterial({ color: "#d9cbb0", emissive: "#ffd9a0", emissiveIntensity: 0.06, roughness: 0.7 }), 0.085);
  const logo = logoRelief(assets.logoSvg, assets.logoImage, 1.82);
  logo.castShadow = true;
  add(root, logo, [0, 0.25, 0.155]);
  const words = canvasTexture(1024, 220, (g, w, h) => {
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = "#114c61";
    g.font = `700 150px ${assets.font}`;
    g.fillText("SynQ", w / 2, h / 2 + 6);
  });
  add(root, new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.365), new THREE.MeshBasicMaterial({ map: words, transparent: true, toneMapped: false })), [0, -0.83, 0.158]);
  for (const [x, y] of [[-1.3, 1.05], [1.3, 1.05], [-1.3, -1.05], [1.3, -1.05]]) cylinder(root, 0.045, 0.045, 0.06, metal("#c9af6f"), [x, y, 0.16], [Math.PI / 2, 0, 0], 20);
}

function poster(parent: THREE.Object3D, position: V3, size: [number, number], title: string, image: HTMLImageElement, colors: [string, string, string], font: string, tilt: number) {
  const [w, h] = size;
  const root = item(parent, `${title} poster`, "Framed print from the SynQ family, pinned on the shelf wall.");
  root.position.set(...position);
  root.rotation.set(tilt, Math.PI / 2, 0, "YXZ");
  root.rotation.set(0, Math.PI / 2, 0);
  const frame = add(root, new THREE.Group(), [0, 0, 0], [0, 0, tilt]);
  box(frame, [w, h, 0.07], mat("#2b231d", 0.45), [0, 0, 0], undefined, 0.015);
  const art = canvasTexture(Math.round(w * 512), Math.round(h * 512), (g, cw, ch) => {
    const gradient = g.createLinearGradient(0, 0, 0, ch);
    gradient.addColorStop(0, colors[0]);
    gradient.addColorStop(1, colors[1]);
    g.fillStyle = gradient;
    g.fillRect(0, 0, cw, ch);
    const r = random(title.length * 13);
    for (let i = 0; i < 50; i++) {
      g.fillStyle = `rgba(255,240,210,${0.2 + r() * 0.5})`;
      g.beginPath();
      g.arc(r() * cw, r() * ch * 0.8, 1 + r() * 2.5, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = "rgba(248,245,239,0.94)";
    g.beginPath();
    g.arc(cw / 2, ch * 0.42, cw * 0.36, 0, Math.PI * 2);
    g.fill();
    const s = cw * 0.66;
    g.drawImage(image, cw / 2 - s / 2, ch * 0.42 - s / 2, s, s);
    g.textAlign = "center";
    g.fillStyle = colors[2];
    g.font = `700 ${Math.round(cw * 0.16)}px ${font}`;
    g.fillText(title.toUpperCase(), cw / 2, ch * 0.89);
    g.strokeStyle = colors[2];
    g.lineWidth = 4;
    g.strokeRect(14, 14, cw - 28, ch - 28);
  });
  add(frame, new THREE.Mesh(new THREE.PlaneGeometry(w - 0.09, h - 0.09), mat("#ffffff", 0.7, { map: art })), [0, 0, 0.038]);
  sphere(frame, 0.04, metal("#c9af6f"), [0, h / 2 - 0.03, 0.05], [1, 1, 0.5]);
}

function shelf(scene: THREE.Object3D, font: string) {
  const top = 5.14;
  const base = item(scene, "Wall shelf", "Floating walnut shelf on brass brackets.");
  const wood = mat("#ffffff", 0.4, { map: woodTexture("#7a4c2c", 19, 2), clearcoat: 0.4 });
  box(base, [0.62, 0.13, 3.3], wood, [-2.69, top - 0.065, 0.15]);
  for (const z of [-1.2, 1.5]) tube(base, [[-2.98, top - 0.6, z], [-2.95, top - 0.2, z], [-2.5, top - 0.14, z]], 0.028, metal("#c9af6f"));

  const speaker = item(scene, "Speaker", "Fabric-fronted speaker for calm background sound.");
  speaker.position.set(-2.67, top, 1.15);
  box(speaker, [0.45, 0.58, 0.9], mat("#1c2126", 0.5), [0, 0.29, 0], undefined, 0.09);
  for (const [z, r] of [[-0.2, 0.17], [0.22, 0.12]]) {
    cylinder(speaker, r, r, 0.03, mat("#2f373d", 0.95, { bumpMap: grain(128, 2000, 1, 5, 2), bumpScale: 2 }), [0.232, 0.28, z], [0, 0, Math.PI / 2]);
    mesh(speaker, new THREE.TorusGeometry(r, 0.014, 10, 40), metal("#c9af6f"), [0.248, 0.28, z], [0, Math.PI / 2, 0]);
  }

  const players = item(scene, "Audio deck", "Low-profile audio deck with a status light.");
  players.position.set(-2.68, top, 0.2);
  box(players, [0.42, 0.11, 0.66], mat("#262b30", 0.4), [0, 0.055, 0]);
  box(players, [0.36, 0.09, 0.55], mat("#3a3f45", 0.4), [0, 0.16, 0.02]);
  sphere(players, 0.016, glow("#63e0b8", 3), [0.216, 0.055, 0.22]);

  const books = item(scene, "Books", "Titles on sleep, focus, mood and care.");
  books.position.set(-2.69, top, -0.75);
  let z = 0.42;
  const titles: [string, string, number, number][] = [["SLEEP", "#2b7080", 0.19, 0.82], ["FOCUS", "#c9af6f", 0.15, 0.72], ["MOOD", "#8a4b52", 0.2, 0.86], ["CARE", "#1d4e63", 0.17, 0.77]];
  titles.forEach(([title, color, thick, height]) => {
    z -= thick / 2;
    const book = add(books, new THREE.Group(), [0, 0, z]);
    box(book, [0.44, height, thick - 0.012], mat(color, 0.6), [0, height / 2, 0], undefined, 0.015);
    const spine = canvasTexture(96, 512, (g) => {
      g.fillStyle = color;
      g.fillRect(0, 0, 96, 512);
      g.fillStyle = "#f8f1de";
      g.fillRect(0, 60, 96, 6);
      g.fillRect(0, 440, 96, 6);
      g.translate(48, 256);
      g.rotate(-Math.PI / 2);
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.font = `700 46px ${font}`;
      g.fillText(title, 0, 4);
    });
    add(book, new THREE.Mesh(new THREE.PlaneGeometry(thick - 0.04, height - 0.05), mat("#ffffff", 0.6, { map: spine })), [0.2215, height / 2, 0], [0, Math.PI / 2, 0]);
    z -= thick / 2;
  });

  plant(scene, "Shelf plant", [-2.66, top, -1.25], 0.72, 16, "#b8623f", 71);
}

/* ---------- floor objects ---------- */

function floorItems(scene: THREE.Object3D) {
  const pad = item(scene, "Game controller", "Wireless controller with twin sticks, for a proper break.");
  pad.position.set(-2.0, 0.02, 2.05);
  pad.rotation.y = 0.65;
  pad.scale.setScalar(1.15);
  const body = mat("#e6e2da", 0.35, { clearcoat: 0.6 });
  const black = mat("#1a1e23", 0.5);
  box(pad, [0.78, 0.16, 0.38], body, [0, 0.11, 0], undefined, 0.08);
  for (const side of [-1, 1]) {
    const grip = mesh(pad, new THREE.CapsuleGeometry(0.11, 0.26, 8, 20), body, [0.34 * side, 0.1, 0.17], [Math.PI / 2, 0, -0.38 * side]);
    grip.scale.set(1, 1, 0.85);
    cylinder(pad, 0.075, 0.075, 0.02, mat("#8e959b"), [0.16 * side, 0.195, 0.07]);
    cylinder(pad, 0.035, 0.035, 0.07, black, [0.16 * side, 0.23, 0.07]);
    sphere(pad, 0.055, black, [0.16 * side, 0.265, 0.07], [1, 0.4, 1]);
    box(pad, [0.19, 0.06, 0.08], black, [0.26 * side, 0.15, -0.2]);
  }
  box(pad, [0.13, 0.03, 0.045], black, [-0.28, 0.2, -0.06]);
  box(pad, [0.045, 0.03, 0.13], black, [-0.28, 0.2, -0.06]);
  ["#2b7080", "#c9af6f", "#b07a7a", "#7fb0ae"].forEach((c, i) => {
    const a = (i * Math.PI) / 2;
    cylinder(pad, 0.028, 0.028, 0.035, mat(c, 0.3, { clearcoat: 1 }), [0.28 + Math.cos(a) * 0.065, 0.2, -0.06 + Math.sin(a) * 0.065]);
  });
  box(pad, [0.2, 0.015, 0.14], black, [0, 0.19, -0.09]);

  const buds = item(scene, "Wireless earbuds", "A pair of earbuds beside their charging case.");
  buds.position.set(-0.75, 0.02, 2.4);
  const white = mat("#eeebe5", 0.25, { clearcoat: 1 });
  for (const [x, z, a] of [[-0.18, 0, 0.5], [0.14, 0.12, -0.9]]) {
    const bud = add(buds, new THREE.Group(), [x, 0.06, z], [0, a, 0]);
    sphere(bud, 0.065, white, [0, 0, 0], [1, 0.85, 1]);
    mesh(bud, new THREE.CapsuleGeometry(0.03, 0.17, 6, 14), white, [0.03, -0.015, 0.11], [Math.PI / 2, 0, -0.2]);
    sphere(bud, 0.028, mat("#3a3f45", 0.6), [-0.05, 0, -0.025]);
  }
  box(buds, [0.24, 0.12, 0.18], white, [0.05, 0.06, -0.28], [0, 0.3, 0], 0.055);

  const phone = item(scene, "Phone", "Phone lying face up, ready for the daily check-in.");
  phone.position.set(0.2, 0.02, 2.3);
  phone.rotation.y = 0.32;
  box(phone, [0.5, 0.07, 0.95], metal("#3b4247", 0.3), [0, 0.035, 0], undefined, 0.03);
  box(phone, [0.45, 0.008, 0.9], mat("#0d1a22", 0.08, { clearcoat: 1 }), [0, 0.071, 0], undefined, 0.003);
  box(phone, [0.12, 0.004, 0.025], mat("#000000", 0.2), [0, 0.077, -0.41], undefined, 0.002);

  const tablet = item(scene, "Tablet", "Tablet with a soft glass screen and pencil.");
  tablet.position.set(1.35, 0.02, 2.05);
  tablet.rotation.y = -0.18;
  box(tablet, [1.05, 0.065, 1.35], metal("#2c3237", 0.3), [0, 0.033, 0], undefined, 0.03);
  box(tablet, [0.96, 0.008, 1.26], mat("#0e1c25", 0.06, { clearcoat: 1 }), [0, 0.067, 0], undefined, 0.003);
  cylinder(tablet, 0.028, 0.028, 1.05, mat("#e6e3dc", 0.3), [0.6, 0.03, 0.05], [Math.PI / 2, 0, 0], 16);

  const blocks = item(scene, "Wooden blocks", "Two oiled wooden desk blocks, inlaid with brass.");
  blocks.position.set(2.4, 0.02, 1.2);
  blocks.rotation.y = -0.45;
  const wood = mat("#ffffff", 0.5, { map: woodTexture("#c79a62", 23, 1) });
  for (const x of [-0.14, 0.16]) box(blocks, [0.27, 0.13, 0.66], wood, [x, 0.065, 0], undefined, 0.035);
  box(blocks, [0.04, 0.008, 0.3], metal("#c9af6f"), [-0.14, 0.133, 0]);

  plant(scene, "Floor plant", [2.35, 0, -2.25], 1.05, 14, "#a95c3d", 44);
}

/* ---------- lighting ---------- */

function lights(scene: THREE.Scene, model: THREE.Object3D) {
  const sky = new THREE.HemisphereLight("#b9c6e6", "#3d2a22", 0.3);
  const key = new THREE.DirectionalLight("#ffdcb8", 2.0);
  key.position.set(10, 13, 11);
  key.target.position.set(1.8, 2, 0.8);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = key.shadow.camera.bottom = -10;
  key.shadow.camera.right = key.shadow.camera.top = 10;
  key.shadow.camera.near = 4;
  key.shadow.camera.far = 40;
  key.shadow.bias = -0.0003;
  key.shadow.normalBias = 0.025;
  key.shadow.radius = 4;
  scene.add(sky, key, key.target);

  const fill = new THREE.DirectionalLight("#7f9fe0", 0.45);
  fill.position.set(8, 4, -2);
  scene.add(fill);

  const signLight = new THREE.PointLight("#ff9d45", 3.2, 7, 1.6);
  signLight.position.set(0.95, 3.55, -2.35);
  const screenLight = new THREE.PointLight("#8fd6e0", 1.6, 3.2, 2);
  screenLight.position.set(0.45, 2.7, -1.45);
  scene.add(signLight, screenLight);

  const day = new THREE.Color("#ffdcb8");
  const moon = new THREE.Color("#8ba4e8");
  onTick(model, (_, night) => {
    sky.intensity = THREE.MathUtils.lerp(0.42, 0.14, night);
    key.intensity = THREE.MathUtils.lerp(2.1, 0.55, night);
    key.color.copy(day).lerp(moon, night);
    fill.intensity = THREE.MathUtils.lerp(0.5, 0.2, night);
    signLight.intensity = 2.4 + night * 3.5;
    screenLight.intensity = 0.9 + night * 2;
    scene.environmentIntensity = THREE.MathUtils.lerp(0.28, 0.09, night);
  });
}

export function buildDiorama(scene: THREE.Scene, assets: DioramaAssets) {
  const model = new THREE.Group();
  model.name = "SynQ diorama";
  scene.add(model);

  platform(model);
  walls(model);
  ledStrips(model);
  rug(model);
  desk(model);
  laptop(model, assets.font);
  deskItems(model);
  plant(model, "Desk plant", [-0.98, DESK_Y, -2.45], 0.95, 17, "#b8623f", 5);
  plant(model, "Corner plant", [2.38, DESK_Y, -2.62], 1.0, 20, "#8f5a3c", 22);
  chair(model);
  seatDeveloper(model, assets.avatar);
  sign(model, assets);
  shelf(model, assets.font);
  poster(model, [-2.96, 3.85, 1.45], [0.98, 1.32], "Breathe", assets.marks.synq, ["#114c61", "#2b7080", "#f8f5ef"], assets.font, -0.025);
  poster(model, [-2.96, 3.95, 0.2], [0.94, 1.1], "Lumina", assets.marks.lumina, ["#c4764d", "#8a4b52", "#fdf3e4"], assets.font, 0.035);
  poster(model, [-2.96, 3.98, -1.0], [0.88, 1.06], "Mira", assets.marks.mira, ["#3c3f66", "#1d4e63", "#f4ead0"], assets.font, -0.04);
  floorItems(model);
  lounge(model);
  plant(model, "Tall plant", [6.45, 0, 3.7], 1.55, 22, "#d9cbb4", 63);
  plant(model, "Reading plant", [-2.3, 0, 6.0 - 0.55], 1.9, 20, "#2b5563", 87);
  lights(scene, model);
  return model;
}
