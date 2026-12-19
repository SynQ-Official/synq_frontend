import * as THREE from "three";
import { add, box, cylinder, grain, item, mat, metal, tube, type V3 } from "./kit";
import { carve, ellipsoid, blend, cone, roundBox, sdfMesh, v } from "./sdf";

/**
 * The task chair, modelled facing +X with the floor at y = 0. The developer (avatar.ts) is posed in the same frame.
 */
export const SEAT = { position: [-0.35, 0, -0.42] as V3, yaw: 0.75 };

export function chair(parent: THREE.Object3D) {
  const root = item(parent, "Task chair", "Padded task chair with contrast piping, armrests and a five-wheel base.");
  root.position.set(...SEAT.position);
  root.rotation.y = SEAT.yaw;
  const fabric = () => mat("#26333f", 0.82, { bumpMap: grain(256, 5000, 1.2, 8, 4), bumpScale: 0.8, sheen: 0.4, sheenColor: new THREE.Color("#5c7385") });
  const frame = metal("#20262b", 0.42);
  const piping = mat("#2b7080", 0.5);

  const seat = carve(roundBox(v(0, 1.17, 0), 0.6, 0.14, 0.62, 0.13), 0.12, ellipsoid(v(0.02, 1.43, 0), 0.5, 0.15, 0.45));
  root.add(sdfMesh(seat, v(-0.68, 0.98, -0.7), v(0.68, 1.36, 0.7), 0.028, fabric()));
  box(root, [0.85, 0.1, 0.85], frame, [-0.02, 1.01, 0]);

  // Backrest, reclined around its lower edge, with side bolsters and a headrest roll.
  const back = add(root, new THREE.Group(), [-0.56, 1.2, 0], [0, 0, 0.17]);
  const shell = blend(0.09,
    roundBox(v(0, 0.86, 0), 0.1, 0.72, 0.5, 0.1),
    cone(v(0.08, 0.3, -0.47), v(0.06, 1.3, -0.47), 0.1, 0.085),
    cone(v(0.08, 0.3, 0.47), v(0.06, 1.3, 0.47), 0.1, 0.085),
    ellipsoid(v(0.07, 0.5, 0), 0.11, 0.2, 0.36),
    cone(v(0.01, 1.53, -0.3), v(0.01, 1.53, 0.3), 0.14),
  );
  back.add(sdfMesh(shell, v(-0.22, 0.06, -0.64), v(0.26, 1.76, 0.64), 0.028, fabric()));
  for (const z of [-0.27, 0.27]) tube(back, [[-0.105, 0.2, z], [-0.112, 0.86, z], [-0.105, 1.5, z]], 0.014, piping);
  box(back, [0.09, 0.62, 0.2], frame, [-0.11, 0.06, 0]);

  for (const z of [-0.74, 0.74]) {
    tube(root, [[-0.2, 1.05, z * 0.8], [-0.15, 1.15, z], [-0.1, 1.68, z]], 0.045, frame);
    box(root, [0.78, 0.11, 0.2], mat("#171d22", 0.55), [0.02, 1.73, z], undefined, 0.05);
  }

  cylinder(root, 0.075, 0.075, 0.6, metal("#b8c0c4", 0.22), [0, 0.68, 0]);
  cylinder(root, 0.13, 0.14, 0.34, frame, [0, 0.5, 0]);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.3;
    const arm = add(root, new THREE.Group(), [0, 0, 0], [0, a, 0]);
    box(arm, [0.78, 0.09, 0.14], frame, [0.39, 0.33, 0], [0, 0, -0.07]);
    cylinder(arm, 0.035, 0.035, 0.12, frame, [0.76, 0.23, 0]);
    for (const z of [-0.055, 0.055]) {
      cylinder(arm, 0.105, 0.105, 0.065, mat("#111416", 0.45), [0.76, 0.14, z], [Math.PI / 2, 0, 0], 28);
      cylinder(arm, 0.045, 0.045, 0.075, metal("#8d979c"), [0.76, 0.14, z], [Math.PI / 2, 0, 0], 20);
    }
  }
  return root;
}
