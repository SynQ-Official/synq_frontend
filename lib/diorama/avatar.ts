import * as THREE from "three";
import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js";
import { item } from "./kit";
import { onTick } from "./live";
import { SEAT } from "./chair";

/**
 * The developer: Microsoft Rocketbox avatar "Male_Adult_08" (MIT licence, see public/assets/diorama/avatar/LICENSE.md),
 * a rigged human that is seated and posed here on its own skeleton.
 */

const PATH = "/assets/diorama/avatar/";
/** Room units per centimetre of the model (1 unit is about 37 cm). */
const SCALE = 0.027;

export async function loadAvatar() {
  const manager = new THREE.LoadingManager();
  // The FBX points at the original .tga files, which are not shipped: the materials are replaced below.
  manager.setURLModifier((url) => (url.toLowerCase().endsWith(".tga") ? "data:image/gif;base64,R0lGODlhAQABAAAAACw=" : url));
  const textures = new THREE.TextureLoader();
  const load = async (name: string, color = true) => {
    const texture = await textures.loadAsync(PATH + name);
    if (color) texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    return texture;
  };
  const [model, body, bodyNormal, head, headNormal, hair, licence] = await Promise.all([
    new FBXLoader(manager).loadAsync(`${PATH}male-adult-08.fbx`),
    load("body.jpg"),
    load("body-normal.jpg", false),
    load("head.jpg"),
    load("head-normal.jpg", false),
    load("hair.png"),
    fetch(`${PATH}LICENSE.md`).then((r) => {
      if (!r.ok) throw new Error(`Avatar licence: ${r.status}`);
      return r.text();
    }),
  ]);
  const skin = (map: THREE.Texture, normalMap: THREE.Texture, roughness: number) =>
    new THREE.MeshStandardMaterial({ map, normalMap, normalScale: new THREE.Vector2(0.8, -0.8), roughness });
  const materials: Record<string, THREE.Material> = {
    body: skin(body, bodyNormal, 0.75),
    head: skin(head, headNormal, 0.6),
    opacity: new THREE.MeshStandardMaterial({ map: hair, transparent: true, alphaTest: 0.3, roughness: 0.6, side: THREE.DoubleSide }),
  };
  const lights: THREE.Object3D[] = [];
  model.traverse((o) => {
    if ((o as THREE.Light).isLight) lights.push(o);
    const m = o as THREE.SkinnedMesh;
    if (!m.isMesh) return;
    const replace = (old: THREE.Material) => materials[old.name.split("_").pop() ?? "body"] ?? materials.body;
    m.material = Array.isArray(m.material) ? m.material.map(replace) : replace(m.material);
    m.castShadow = m.receiveShadow = true;
    m.frustumCulled = false;
  });
  lights.forEach((l) => l.removeFromParent());
  // Travels with the GLB export (node extras), as the MIT licence requires of every copy.
  model.userData.licence = `Avatar: Microsoft Rocketbox Male_Adult_08\n\n${licence}`;
  return model;
}

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export function seatDeveloper(parent: THREE.Object3D, avatar: THREE.Group) {
  const root = item(parent, "Developer", "Seated at the desk, both hands on the keyboard, eyes on the code.");
  root.position.set(...SEAT.position);
  root.rotation.y = SEAT.yaw;
  avatar.scale.setScalar(SCALE);
  avatar.rotation.y = Math.PI / 2; // the model faces +Z, the chair faces +X
  root.add(avatar);
  root.updateMatrixWorld(true);

  const bone = (name: string) => {
    const found = avatar.getObjectByName(`Bip01_${name}`);
    if (!found) throw new Error(`Avatar bone missing: ${name}`);
    return found;
  };
  const at = (o: THREE.Object3D) => o.getWorldPosition(new THREE.Vector3());
  /** Chair frame (+X forward, +Z the person's right) to world. */
  const chairPoint = (x: number, y: number, z: number) => root.localToWorld(v(x, y, z));
  const chairDirection = (x: number, y: number, z: number) => v(x, y, z).normalize().applyQuaternion(root.getWorldQuaternion(new THREE.Quaternion()));

  /** Rotate a bone by a world-space rotation, keeping its own position. */
  const turn = (b: THREE.Object3D, rotation: THREE.Quaternion) => {
    const parentWorld = b.parent!.getWorldQuaternion(new THREE.Quaternion());
    const world = b.getWorldQuaternion(new THREE.Quaternion());
    b.quaternion.copy(parentWorld.invert().multiply(rotation).multiply(world));
    b.updateMatrixWorld(true);
  };
  /** Point the segment bone → child along a world direction. */
  const aim = (b: THREE.Object3D, child: THREE.Object3D, direction: THREE.Vector3) => {
    const current = at(child).sub(at(b)).normalize();
    turn(b, new THREE.Quaternion().setFromUnitVectors(current, direction.clone().normalize()));
  };
  /** Two-bone inverse kinematics: place the end of upper → lower → end on `target`, elbow or knee towards `pole`. */
  const reach = (upper: THREE.Object3D, lower: THREE.Object3D, end: THREE.Object3D, target: THREE.Vector3, pole: THREE.Vector3) => {
    const start = at(upper);
    const a = start.distanceTo(at(lower));
    const b = at(lower).distanceTo(at(end));
    const line = target.clone().sub(start);
    const d = THREE.MathUtils.clamp(line.length(), Math.abs(a - b) + 0.01, a + b - 0.005);
    line.normalize();
    const along = (a * a - b * b + d * d) / (2 * d);
    const side = pole.clone().addScaledVector(line, -pole.dot(line)).normalize();
    const joint = start.clone().addScaledVector(line, along).addScaledVector(side, Math.sqrt(Math.max(0, a * a - along * along)));
    aim(upper, lower, joint.sub(start));
    aim(lower, end, target.clone().sub(at(lower)));
  };

  // Sit: bring the pelvis onto the cushion.
  const pelvis = bone("Pelvis");
  avatar.position.add(root.worldToLocal(chairPoint(-0.1, 1.53, 0)).sub(root.worldToLocal(at(pelvis))));
  root.updateMatrixWorld(true);

  // A light forward lean.
  aim(bone("Spine"), bone("Spine1"), chairDirection(0.0, 1, 0));
  aim(bone("Spine1"), bone("Spine2"), chairDirection(0.08, 1, 0));
  aim(bone("Spine2"), bone("Neck"), chairDirection(0.16, 1, 0));
  aim(bone("Neck"), bone("Head"), chairDirection(0.3, 1, 0));

  for (const [s, side] of [["R", 1], ["L", -1]] as const) {
    const thigh = bone(`${s}_Thigh`);
    const calf = bone(`${s}_Calf`);
    const foot = bone(`${s}_Foot`);
    aim(thigh, calf, chairDirection(1, -0.05, 0.1 * side));
    aim(calf, foot, chairDirection(side > 0 ? 0.3 : 0.18, -1, 0.02 * side));
    aim(foot, bone(`${s}_Toe0`), chairDirection(1, -0.72, 0.12 * side));
  }

  // Hands on the laptop keyboard (room coordinates).
  const targets = { R: v(0.3, 2.23, -1.27), L: v(-0.08, 2.23, -1.52) };
  const fingerJoints: { joint: THREE.Object3D; axis: THREE.Vector3; phase: number }[] = [];
  for (const [s, side] of [["R", 1], ["L", -1]] as const) {
    const upper = bone(`${s}_UpperArm`);
    const fore = bone(`${s}_Forearm`);
    const hand = bone(`${s}_Hand`);
    const wrist = targets[s];
    reach(upper, fore, hand, wrist, chairDirection(-0.35, -1, 0.75 * side));

    const shoulder = at(upper);
    const forward = wrist.clone().sub(shoulder).setY(0).normalize();
    aim(hand, bone(`${s}_Finger2`), forward.clone().setY(-0.12));

    // Turn the palm down: the line from index to little finger must be level, pointing outwards.
    const axis = at(bone(`${s}_Finger2`)).sub(at(hand)).normalize();
    const flatten = (d: THREE.Vector3) => d.addScaledVector(axis, -d.dot(axis)).normalize();
    const across = flatten(at(bone(`${s}_Finger4`)).sub(at(bone(`${s}_Finger1`))));
    const wanted = flatten(new THREE.Vector3().crossVectors(forward, v(0, 1, 0)).multiplyScalar(side));
    const angle = Math.atan2(new THREE.Vector3().crossVectors(across, wanted).dot(axis), across.dot(wanted));
    turn(fore, new THREE.Quaternion().setFromAxisAngle(axis, angle * 0.6));
    aim(fore, hand, wrist.clone().sub(at(fore)));
    turn(hand, new THREE.Quaternion().setFromAxisAngle(axis, angle * 0.4));

    // Curl the fingers onto the keys.
    for (let finger = 1; finger <= 4; finger++) {
      const base = bone(`${s}_Finger${finger}`);
      const chain = [base, base.getObjectByName(`Bip01_${s}_Finger${finger}1`), base.getObjectByName(`Bip01_${s}_Finger${finger}2`)];
      chain.forEach((joint, i) => {
        if (!joint) return;
        const direction = at(joint).sub(at(joint.parent!)).normalize();
        const curlAxis = new THREE.Vector3().crossVectors(direction, v(0, -1, 0)).normalize();
        turn(joint, new THREE.Quaternion().setFromAxisAngle(curlAxis, [0.12, 0.3, 0.28][i]));
        if (i === 0) fingerJoints.push({ joint, axis: curlAxis, phase: finger * 1.9 + side * 2.4 });
      });
    }
  }

  // Eyes on the screen.
  const head = bone("Head");
  const look = v(0.45, 2.72, -1.95).sub(at(head)).sub(v(0, 0.28, 0)).normalize();
  turn(head, new THREE.Quaternion().setFromUnitVectors(chairDirection(1, -0.08, 0), look));

  // Life: typing fingers, breathing, a glance now and then.
  const moves = fingerJoints.map(({ joint, axis, phase }) => {
    const local = axis.clone().applyQuaternion(joint.parent!.getWorldQuaternion(new THREE.Quaternion()).invert()).normalize();
    return { joint, local, phase, rest: joint.quaternion.clone() };
  });
  const spine = bone("Spine2");
  const spineRest = spine.quaternion.clone();
  const headRest = head.quaternion.clone();
  const headUp = v(0, 1, 0).applyQuaternion(head.parent!.getWorldQuaternion(new THREE.Quaternion()).invert()).normalize();
  const swing = new THREE.Quaternion();
  onTick(root, (t) => {
    const typing = Math.sin(t * 0.8) > -0.45 ? 1 : 0;
    for (const { joint, local, phase, rest } of moves) {
      const tap = Math.max(0, Math.sin(t * 11 + phase * 3)) ** 3 * 0.2 * typing;
      joint.quaternion.copy(swing.setFromAxisAngle(local, tap)).multiply(rest);
    }
    spine.quaternion.copy(spineRest);
    spine.rotateZ(Math.sin(t * 1.7) * 0.006);
    head.quaternion.copy(swing.setFromAxisAngle(headUp, Math.sin(t * 0.31) * 0.07)).multiply(headRest);
  });

  root.updateMatrixWorld(true);
  return root;
}
