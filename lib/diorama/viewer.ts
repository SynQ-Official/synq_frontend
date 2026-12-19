import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { GTAOPass } from "three/examples/jsm/postprocessing/GTAOPass.js";
import { OutlinePass } from "three/examples/jsm/postprocessing/OutlinePass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { canvasTexture } from "./kit";
import { collectTicks } from "./live";
import { buildDiorama, type DioramaAssets } from "./scene";

export type Picked = { name: string; description: string; switchable: boolean } | null;
export const VIEWS = ["Overview", "Developer", "Desk", "Lounge", "SynQ sign", "Shelf", "Floor"] as const;
export type ViewName = (typeof VIEWS)[number];

/** [azimuth°, elevation°, target, radius of the sphere that must fit on screen] */
const PRESETS: Record<ViewName, [number, number, [number, number, number], number]> = {
  Overview: [36, 27, [1.8, 2.3, 1.2], 7.5],
  Lounge: [20, 20, [4.6, 1.8, -0.5], 3.4],
  Developer: [40, 13, [-0.4, 2.1, -0.7], 2.15],
  Desk: [14, 33, [0.8, 2.3, -1.9], 1.9],
  "SynQ sign": [4, 3, [0.95, 4.95, -2.8], 1.8],
  Shelf: [68, 12, [-2.7, 4.5, 0.1], 2.1],
  Floor: [16, 52, [0.6, 0.2, 2.1], 3.3],
};

export function createViewer(container: HTMLElement, assets: DioramaAssets, onPick: (picked: Picked) => void, reducedMotion: boolean) {
  const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.35));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false; // only hair-width movements: one shadow render is enough
  renderer.domElement.style.display = "block";
  renderer.domElement.style.touchAction = "none";

  const scene = new THREE.Scene();
  scene.background = canvasTexture(512, 512, (g) => {
    const gradient = g.createRadialGradient(256, 210, 20, 256, 256, 380);
    gradient.addColorStop(0, "#37505c");
    gradient.addColorStop(0.55, "#1b2b34");
    gradient.addColorStop(1, "#0c141a");
    g.fillStyle = gradient;
    g.fillRect(0, 0, 512, 512);
  });
  const bakeEnvironment = () => {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const baked = pmrem.fromScene(room, 0.04);
    scene.environment = baked.texture;
    room.dispose();
    pmrem.dispose();
    return baked;
  };
  let environment = bakeEnvironment();
  scene.environmentIntensity = 0.22;

  let model: THREE.Group;
  try {
    model = buildDiorama(scene, assets);
  } catch (error) {
    renderer.dispose();
    renderer.forceContextLoss();
    throw error;
  }
  container.appendChild(renderer.domElement);
  model.updateMatrixWorld(true);

  const camera = new THREE.PerspectiveCamera(23, 1, 0.3, 120);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = !reducedMotion;
  controls.dampingFactor = 0.08;
  controls.minDistance = 1.6;
  controls.maxDistance = 90;
  controls.maxPolarAngle = Math.PI * 0.53;
  controls.zoomToCursor = true;
  controls.screenSpacePanning = true;

  const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, target);
  composer.addPass(new RenderPass(scene, camera));
  const occlusion = new GTAOPass(scene, camera, 1, 1);
  occlusion.updateGtaoMaterial({ radius: 0.42, distanceExponent: 1.4, thickness: 0.6, scale: 1.1, samples: 16 });
  occlusion.blendIntensity = 0.95;
  composer.addPass(occlusion);
  const outline = new OutlinePass(new THREE.Vector2(1, 1), scene, camera);
  outline.edgeStrength = 4;
  outline.edgeThickness = 1.4;
  outline.visibleEdgeColor.set("#f4dfa6");
  outline.hiddenEdgeColor.set("#3f7f8c");
  outline.enabled = false; // only costs something while an object is selected
  composer.addPass(outline);
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.3, 0.45, 0.95);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  // Render only when something changed: an idle diorama costs nothing.
  let dirty = 4;
  const invalidate = (frames = 2) => {
    dirty = Math.max(dirty, frames);
  };
  controls.addEventListener("change", () => invalidate());

  const ticks = collectTicks(model);
  let playing = !reducedMotion;
  let touring = false;
  let night = 0;
  let nightGoal = 0;
  let clock = 0;
  let previous = performance.now();
  let lastFrame = 0;
  const animate = () => ticks.forEach((tick) => tick(clock, night));
  animate();

  type Flight = { start: number; fromPosition: THREE.Vector3; fromTarget: THREE.Vector3; toPosition: THREE.Vector3; toTarget: THREE.Vector3 };
  let flight: Flight | null = null;
  let current: ViewName | null = "Overview";

  function pose(azimuth: number, elevation: number, center: THREE.Vector3, radius: number) {
    const half = THREE.MathUtils.degToRad(camera.fov / 2);
    const fit = Math.min(half, Math.atan(Math.tan(half) * camera.aspect));
    const distance = radius / Math.sin(fit);
    const a = THREE.MathUtils.degToRad(azimuth);
    const e = THREE.MathUtils.degToRad(elevation);
    return new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(distance).add(center);
  }

  function flyTo(position: THREE.Vector3, center: THREE.Vector3, instant = false) {
    if (instant || reducedMotion) {
      flight = null;
      camera.position.copy(position);
      controls.target.copy(center);
      controls.update();
      invalidate(4);
      return;
    }
    flight = { start: performance.now(), fromPosition: camera.position.clone(), fromTarget: controls.target.clone(), toPosition: position, toTarget: center };
  }

  function view(name: ViewName, instant = false) {
    const [azimuth, elevation, center, radius] = PRESETS[name];
    const c = new THREE.Vector3(...center);
    current = name;
    flyTo(pose(azimuth, elevation, c, radius), c, instant);
  }

  let selected: THREE.Object3D | null = null;
  function select(object: THREE.Object3D | null) {
    selected = object;
    outline.selectedObjects = object ? [object] : [];
    outline.enabled = !!object;
    onPick(object ? { name: object.name, description: object.userData.description as string, switchable: !!object.userData.toggle } : null);
    invalidate(4);
  }

  /** Close-up on the selected object, keeping the current viewing direction. */
  function inspect() {
    if (!selected) return;
    touring = false;
    const bounds = new THREE.Box3().setFromObject(selected).getBoundingSphere(new THREE.Sphere());
    const direction = camera.position.clone().sub(controls.target).normalize();
    const azimuth = THREE.MathUtils.radToDeg(Math.atan2(direction.x, direction.z));
    const elevation = Math.max(8, THREE.MathUtils.radToDeg(Math.asin(direction.y)));
    current = null;
    flyTo(pose(azimuth, elevation, bounds.center, Math.max(0.55, bounds.radius * 1.05)), bounds.center.clone());
  }

  const raycaster = new THREE.Raycaster();
  const down = { x: 0, y: 0 };
  function pick(event: MouseEvent) {
    const rect = renderer.domElement.getBoundingClientRect();
    raycaster.setFromCamera(new THREE.Vector2(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1), camera);
    let object: THREE.Object3D | null = raycaster.intersectObject(model, true)[0]?.object ?? null;
    while (object && !object.userData.selectable) object = object.parent;
    return object;
  }
  const onDown = (e: PointerEvent) => {
    down.x = e.clientX;
    down.y = e.clientY;
    flight = null;
    current = null;
    touring = false;
  };
  const toggleSelected = () => {
    const toggle = selected?.userData.toggle as (() => void) | undefined;
    if (!toggle) return;
    toggle();
    animate();
    invalidate(4);
  };
  // `click` carries the click count, so the second click of a double-click does not switch the object back.
  const onClick = (e: MouseEvent) => {
    if (e.detail > 1 || Math.hypot(e.clientX - down.x, e.clientY - down.y) >= 5) return;
    select(pick(e));
    toggleSelected();
  };
  const onDouble = (e: MouseEvent) => {
    select(pick(e));
    inspect();
  };
  const onWheel = () => {
    flight = null;
    current = null;
    touring = false;
  };
  const onRestored = () => {
    environment.dispose();
    environment = bakeEnvironment();
    renderer.shadowMap.needsUpdate = true;
    invalidate(4);
  };
  renderer.domElement.addEventListener("webglcontextrestored", onRestored);
  renderer.domElement.addEventListener("pointerdown", onDown);
  renderer.domElement.addEventListener("click", onClick);
  renderer.domElement.addEventListener("dblclick", onDouble);
  renderer.domElement.addEventListener("wheel", onWheel, { passive: true });

  function resize() {
    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    renderer.setSize(width, height);
    composer.setPixelRatio(renderer.getPixelRatio());
    composer.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.shadowMap.needsUpdate = true;
    if (current) view(current, true); // also ends a flight framed for the old size
    invalidate(4);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  resize();
  view("Overview", true);

  // Weak graphics cards: if the living scene stutters, trade effects for smoothness, one step at a time.
  let frameTime = 0;
  let samples = 0;
  let quality = 2;
  function adapt(delta: number) {
    if (!playing || quality === 0 || document.hidden) return;
    frameTime += delta;
    if (++samples < 10) return;
    const average = frameTime / samples;
    if (average > 0.05) {
      quality = average > 0.09 ? 0 : quality - 1;
      occlusion.enabled = false;
      if (quality === 0) {
        bloom.enabled = false;
        renderer.setPixelRatio(0.85);
        composer.setPixelRatio(0.85);
        target.samples = 0;
        composer.renderTarget1.samples = 0;
        composer.renderTarget2.samples = 0;
        composer.renderTarget1.dispose();
        composer.renderTarget2.dispose();
        resize();
      }
    }
    frameTime = 0;
    samples = 0;
  }

  renderer.setAnimationLoop(() => {
    const now = performance.now();
    const delta = Math.min(0.1, (now - previous) / 1000);
    previous = now;
    adapt(delta);
    if (flight) {
      const t = Math.min(1, Math.max(0, (now - flight.start) / 1100));
      const k = t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
      camera.position.lerpVectors(flight.fromPosition, flight.toPosition, k);
      controls.target.lerpVectors(flight.fromTarget, flight.toTarget, k);
      if (t >= 1) flight = null;
      invalidate();
    } else if (touring) {
      // A slow sweep in front of the two open sides, never behind the walls.
      const [, elevation, center, radius] = PRESETS.Overview;
      const c = new THREE.Vector3(...center);
      const goal = pose(38 + Math.sin(clock * 0.16) * 34, elevation - 6 + Math.sin(clock * 0.11) * 7, c, radius * 0.92);
      camera.position.lerp(goal, 1 - Math.exp(-delta * 1.5));
      controls.target.lerp(c, 1 - Math.exp(-delta * 1.5));
      invalidate();
    }
    if (night !== nightGoal) {
      night = reducedMotion ? nightGoal : THREE.MathUtils.clamp(night + Math.sign(nightGoal - night) * delta * 0.8, 0, 1);
      animate();
      invalidate();
    }
    // Living scene at about 30 frames a second; when paused, only draw on change.
    if (playing && now - lastFrame >= 32) {
      clock += Math.min(0.1, (now - lastFrame) / 1000);
      animate();
      invalidate(1);
    }
    if (!playing && now - lastFrame >= 1000) {
      animate();
      invalidate(1);
    }
    controls.update();
    if (dirty > 0 && now - lastFrame >= 32) {
      lastFrame = now;
      dirty--;
      composer.render();
    }
  });

  return {
    view,
    inspect,
    names: () => model.children.filter((o) => o.userData.selectable).map((o) => o.name),
    choose(name: string) {
      select(name ? (model.getObjectByName(name) ?? null) : null);
    },
    toggle: toggleSelected,
    setNight(value: boolean) {
      nightGoal = value ? 1 : 0;
    },
    setPlaying(value: boolean) {
      playing = value;
    },
    setTour(value: boolean) {
      touring = value;
      current = null;
      flight = null;
    },
    clear: () => select(null),
    reset() {
      select(null);
      view("Overview");
    },
    /** Arrow keys orbit, +/- zoom: the same moves as the mouse, for keyboard users. */
    nudge(azimuth: number, elevation: number, zoom = 1) {
      touring = false;
      flight = null;
      current = null;
      const spherical = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
      spherical.theta += azimuth;
      spherical.phi = THREE.MathUtils.clamp(spherical.phi - elevation, 0.08, controls.maxPolarAngle);
      spherical.radius = THREE.MathUtils.clamp(spherical.radius * zoom, controls.minDistance, controls.maxDistance);
      camera.position.setFromSpherical(spherical).add(controls.target);
      controls.update();
      invalidate();
    },
    async exportGlb() {
      const data = await new GLTFExporter().parseAsync(model, { binary: true });
      return new Blob([data as ArrayBuffer], { type: "model/gltf-binary" });
    },
    stats() {
      let triangles = 0;
      let meshes = 0;
      model.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        meshes++;
        triangles += (m.geometry.index?.count ?? m.geometry.attributes.position.count) / 3;
      });
      return { meshes, triangles: Math.round(triangles) };
    },
    dispose() {
      renderer.setAnimationLoop(null);
      observer.disconnect();
      renderer.domElement.removeEventListener("pointerdown", onDown);
      renderer.domElement.removeEventListener("click", onClick);
      renderer.domElement.removeEventListener("dblclick", onDouble);
      renderer.domElement.removeEventListener("wheel", onWheel);
      renderer.domElement.removeEventListener("webglcontextrestored", onRestored);
      controls.dispose();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh && !(o as THREE.Points).isPoints) return;
        (o as THREE.SkinnedMesh).skeleton?.dispose();
        m.geometry.dispose();
        for (const material of Array.isArray(m.material) ? m.material : [m.material]) {
          for (const value of Object.values(material)) if (value instanceof THREE.Texture) value.dispose();
          material.dispose();
        }
      });
      environment.dispose();
      (scene.background as THREE.Texture).dispose();
      composer.passes.forEach((pass) => pass.dispose());
      composer.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}

export type Viewer = ReturnType<typeof createViewer>;
