import * as THREE from "three";

/**
 * Organic modelling: shapes are described as signed distance functions, blended smoothly, then meshed with
 * "surface nets". This gives continuous skin, cloth and cushions without any downloaded model.
 */

export type Sdf = (x: number, y: number, z: number) => number;
type P = THREE.Vector3;

export const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Capsule whose radius goes from `ra` at `a` to `rb` at `b`. */
export function cone(a: P, b: P, ra: number, rb = ra): Sdf {
  const bx = b.x - a.x, by = b.y - a.y, bz = b.z - a.z;
  const l2 = bx * bx + by * by + bz * bz || 1e-9;
  return (x, y, z) => {
    const px = x - a.x, py = y - a.y, pz = z - a.z;
    const t = Math.min(1, Math.max(0, (px * bx + py * by + pz * bz) / l2));
    return Math.hypot(px - bx * t, py - by * t, pz - bz * t) - (ra + (rb - ra) * t);
  };
}

export function ellipsoid(c: P, rx: number, ry: number, rz: number): Sdf {
  return (x, y, z) => {
    const px = x - c.x, py = y - c.y, pz = z - c.z;
    const k0 = Math.hypot(px / rx, py / ry, pz / rz);
    const k1 = Math.hypot(px / (rx * rx), py / (ry * ry), pz / (rz * rz));
    return k1 === 0 ? -Math.min(rx, ry, rz) : (k0 * (k0 - 1)) / k1;
  };
}

export function roundBox(c: P, hx: number, hy: number, hz: number, r: number): Sdf {
  return (x, y, z) => {
    const qx = Math.abs(x - c.x) - hx + r, qy = Math.abs(y - c.y) - hy + r, qz = Math.abs(z - c.z) - hz + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r;
  };
}

/** Smooth union of several shapes; `k` is the blend radius. */
export function blend(k: number, ...shapes: Sdf[]): Sdf {
  return (x, y, z) => {
    let d = shapes[0](x, y, z);
    for (let i = 1; i < shapes.length; i++) {
      const e = shapes[i](x, y, z);
      const h = Math.max(k - Math.abs(d - e), 0) / k;
      d = Math.min(d, e) - h * h * k * 0.25;
    }
    return d;
  };
}

export function carve(shape: Sdf, k: number, ...holes: Sdf[]): Sdf {
  return (x, y, z) => {
    let d = shape(x, y, z);
    for (const hole of holes) {
      const e = -hole(x, y, z);
      const h = Math.max(k - Math.abs(d - e), 0) / k;
      d = Math.max(d, e) + h * h * k * 0.25;
    }
    return d;
  };
}

export function sdfMesh(
  shape: Sdf,
  min: P,
  max: P,
  step: number,
  material: THREE.Material,
  color?: (p: P, out: THREE.Color) => void,
): THREE.Mesh {
  const n = [0, 1, 2].map((a) => Math.ceil((max.getComponent(a) - min.getComponent(a)) / step) + 1);
  const [nx, ny, nz] = n;
  const values = new Float32Array(nx * ny * nz);
  for (let k = 0, i3 = 0; k < nz; k++)
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) values[i3++] = shape(min.x + i * step, min.y + j * step, min.z + k * step);

  const stride = [1, nx, nx * ny];
  const cellVertex = new Int32Array(nx * ny * nz).fill(-1);
  const positions: number[] = [];
  const normals: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  const corner = Array.from({ length: 8 }, (_, c) => (c & 1) * stride[0] + ((c >> 1) & 1) * stride[1] + ((c >> 2) & 1) * stride[2]);
  const edges: [number, number][] = [];
  for (let c = 0; c < 8; c++) for (let a = 0; a < 3; a++) if (!(c & (1 << a))) edges.push([c, c | (1 << a)]);

  const p = v(0, 0, 0);
  const normal = v(0, 0, 0);
  const tint = new THREE.Color();
  const e = step * 0.5;

  for (let k = 0; k < nz - 1; k++)
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        const base = i + j * nx + k * nx * ny;
        let sx = 0, sy = 0, sz = 0, count = 0;
        for (const [a, b] of edges) {
          const va = values[base + corner[a]], vb = values[base + corner[b]];
          if (va < 0 === vb < 0) continue;
          const t = va / (va - vb);
          sx += (a & 1) + ((b & 1) - (a & 1)) * t;
          sy += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t;
          sz += ((a >> 2) & 1) + (((b >> 2) & 1) - ((a >> 2) & 1)) * t;
          count++;
        }
        if (!count) continue;
        p.set(min.x + (i + sx / count) * step, min.y + (j + sy / count) * step, min.z + (k + sz / count) * step);
        normal.set(
          shape(p.x + e, p.y, p.z) - shape(p.x - e, p.y, p.z),
          shape(p.x, p.y + e, p.z) - shape(p.x, p.y - e, p.z),
          shape(p.x, p.y, p.z + e) - shape(p.x, p.y, p.z - e),
        ).normalize();
        // One Newton step pulls the vertex onto the surface and removes grid stair-steps.
        const d = shape(p.x, p.y, p.z);
        if (Math.abs(d) < step) p.addScaledVector(normal, -d);
        cellVertex[base] = positions.length / 3;
        positions.push(p.x, p.y, p.z);
        normals.push(normal.x, normal.y, normal.z);
        if (color) {
          color(p, tint);
          colors.push(tint.r, tint.g, tint.b);
        }
      }

  for (let k = 0; k < nz; k++)
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        const at = [i, j, k];
        const base = i + j * nx + k * nx * ny;
        for (let a = 0; a < 3; a++) {
          const u = (a + 1) % 3, w = (a + 2) % 3;
          if (at[a] >= n[a] - 1 || at[u] < 1 || at[w] < 1 || at[u] >= n[u] - 1 || at[w] >= n[w] - 1) continue;
          const inside = values[base] < 0;
          if (inside === values[base + stride[a]] < 0) continue;
          const q = [base - stride[u] - stride[w], base - stride[w], base, base - stride[u]].map((c) => cellVertex[c]);
          if (q.some((index) => index < 0)) continue;
          if (inside) indices.push(q[0], q[1], q[2], q[0], q[2], q[3]);
          else indices.push(q[0], q[2], q[1], q[0], q[3], q[2]);
        }
      }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  if (color) {
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    (material as THREE.MeshPhysicalMaterial).vertexColors = true;
  }
  geometry.setIndex(indices);
  const result = new THREE.Mesh(geometry, material);
  result.castShadow = result.receiveShadow = true;
  return result;
}

/** Bounding box around a list of points, grown by `pad`. */
export function bounds(pad: number, ...points: P[]): [P, P] {
  const b = new THREE.Box3().setFromPoints(points).expandByScalar(pad);
  return [b.min, b.max];
}
