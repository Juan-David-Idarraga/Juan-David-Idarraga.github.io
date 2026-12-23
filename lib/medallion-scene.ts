import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  BufferGeometry,
  CanvasTexture,
  BoxGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  DirectionalLight,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Group,
  LatheGeometry,
  type Material,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PMREMGenerator,
  Path,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  Scene,
  Shape,
  Vector2,
  WebGLRenderer,
} from "three";
import { goldEmblem, silverEmblem, type EmblemShape } from "@/data/emblem";

export type MedallionHandle = {
  dispose: () => void;
  setActive: (active: boolean) => void;
};

type MedallionOptions = {
  reduceMotion: boolean;
  onReady: () => void;
  onFail: () => void;
};

const GOLD = new Color("#ffc42e");
const SILVER = new Color("#eceef1");
const DOME = 0.42;
const TURN = Math.PI * 2;

function toShape({ outline, holes }: EmblemShape) {
  const points = (list: number[][]) => list.map(([x, y]) => new Vector2(x, y));
  const shape = new Shape(points(outline));
  shape.holes.push(...holes.map((hole) => new Path(points(hole))));
  return shape;
}

function extrude(shapes: EmblemShape[], depth: number, bevel: number) {
  const geometry = new ExtrudeGeometry(shapes.map(toShape), {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments: 2,
    curveSegments: 1,
  });
  // Curvo levemente las normales de las caras planas: así cada zona refleja una luz
  // distinta y el metal se ve pulido, en vez de tener un solo tono parejo.
  const position = geometry.getAttribute("position");
  const normal = geometry.getAttribute("normal");
  for (let index = 0; index < position.count; index += 1) {
    if (normal.getZ(index) < 0.98) continue;
    normal.setXYZ(index, position.getX(index) * DOME, position.getY(index) * DOME, 1);
  }
  return geometry;
}

// Pinto el borde de oro a plata de izquierda a derecha, igual que en el logo.
function paintRim(geometry: LatheGeometry | CylinderGeometry) {
  const position = geometry.getAttribute("position");
  const colors: number[] = [];
  const mixed = new Color();
  for (let index = 0; index < position.count; index += 1) {
    const amount = Math.min(Math.max((position.getX(index) + 0.22) / 0.55, 0), 1);
    mixed.copy(GOLD).lerp(SILVER, amount * amount * (3 - 2 * amount));
    colors.push(mixed.r, mixed.g, mixed.b);
  }
  geometry.setAttribute("color", new Float32BufferAttribute(colors, 3));
  return geometry;
}

// Un estudio de luces propio: los metales solo se ven bien si tienen qué reflejar.
function createStudio() {
  const studio = new Scene();
  studio.background = new Color("#0b0a08");
  const box = new BoxGeometry(1, 1, 1);
  const panel = (color: string, power: number, position: [number, number, number], size: [number, number, number]) => {
    const material = new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power) });
    const mesh = new Mesh(box, material);
    mesh.position.set(...position);
    mesh.scale.set(...size);
    studio.add(mesh);
  };
  panel("#fff4dc", 9, [0, 6, 3], [7, 0.2, 3]);
  panel("#ffffff", 7, [-6, 1.5, 4], [0.2, 6, 2]);
  panel("#ffe2a3", 5, [6, 0, 4], [0.2, 5, 1.4]);
  panel("#cfe0ff", 2.4, [3, -5, 4], [6, 0.2, 2]);
  panel("#fff8ea", 3.2, [-2.2, 2.6, 8], [3.4, 1.1, 0.2]);
  panel("#fff1d0", 1.5, [0, 0.6, 9.5], [13, 4, 0.2]);
  panel("#ffffff", 6, [3.4, 3.4, 7], [1, 2.6, 0.2]);
  panel("#ffe9bd", 2.2, [-4.5, -3, 7], [2.4, 2, 0.2]);
  panel("#fff4dc", 7, [0, 5, -5], [6, 0.2, 3]);
  panel("#ffffff", 5, [5, 1, -5], [0.2, 5, 2]);
  return {
    studio,
    release: () => {
      box.dispose();
      studio.traverse((item) => {
        if (item instanceof Mesh) (item.material as Material).dispose();
      });
    },
  };
}

function createMedallion() {
  const medallion = new Group();
  const gold = new MeshPhysicalMaterial({ color: GOLD, metalness: 1, roughness: 0.2, clearcoat: 0.5, clearcoatRoughness: 0.12 });
  const goldPlate = new MeshStandardMaterial({ color: GOLD, metalness: 1, roughness: 0.3 });
  const silver = new MeshPhysicalMaterial({ color: SILVER, metalness: 1, roughness: 0.17, clearcoat: 0.5, clearcoatRoughness: 0.12 });
  const silverPlate = new MeshStandardMaterial({ color: SILVER, metalness: 1, roughness: 0.27 });
  const rim = new MeshPhysicalMaterial({ vertexColors: true, metalness: 1, roughness: 0.2, clearcoat: 0.4, side: DoubleSide });
  const enamel = new MeshPhysicalMaterial({ color: "#0d0c0a", metalness: 0.35, roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.28 });

  const face = new Group();
  const pieces: Array<[EmblemShape[], number, number, number, Material]> = [
    [goldEmblem.base, 0.045, 0.012, 0.062, gold],
    [goldEmblem.plate, 0.012, 0.008, 0.118, goldPlate],
    [silverEmblem.base, 0.045, 0.012, 0.062, silver],
    [silverEmblem.plate, 0.012, 0.008, 0.118, silverPlate],
  ];
  pieces.forEach(([shapes, depth, bevel, z, material]) => {
    const mesh = new Mesh(extrude(shapes, depth, bevel), material);
    mesh.position.z = z;
    face.add(mesh);
  });
  const reverse = face.clone();
  reverse.rotation.y = Math.PI;
  medallion.add(face, reverse);

  const core = new Mesh(new CylinderGeometry(0.99, 0.99, 0.13, 128), enamel);
  core.rotation.x = Math.PI / 2;
  medallion.add(core);

  // Perfil del canto: se gira alrededor del eje para formar el anillo completo.
  const profile = [
    [0.965, -0.05], [0.965, -0.115], [0.975, -0.13], [1.01, -0.13], [1.03, -0.112],
    [1.03, 0.112], [1.01, 0.13], [0.975, 0.13], [0.965, 0.115], [0.965, 0.05],
  ].map(([x, y]) => new Vector2(x, y));
  const ring = new Mesh(paintRim(new LatheGeometry(profile, 160)), rim);
  ring.rotation.x = Math.PI / 2;
  medallion.add(ring);

  // Estriado del canto, como el de una moneda acuñada.
  const reeded = new CylinderGeometry(1.03, 1.03, 0.17, 480, 1, true);
  const position = reeded.getAttribute("position");
  for (let index = 0; index < position.count; index += 1) {
    const scale = index % 4 < 2 ? 1.006 : 1;
    position.setX(index, position.getX(index) * scale);
    position.setZ(index, position.getZ(index) * scale);
  }
  const edge = reeded.toNonIndexed();
  edge.computeVertexNormals();
  const grooves = new Mesh(paintRim(edge as CylinderGeometry), rim);
  grooves.rotation.x = Math.PI / 2;
  medallion.add(grooves);
  reeded.dispose();
  return medallion;
}

// Polvo dorado que orbita el medallón y pasa por delante y por detrás.
function createDust() {
  const spark = document.createElement("canvas");
  spark.width = 32;
  spark.height = 32;
  const context = spark.getContext("2d");
  if (context) {
    const glow = context.createRadialGradient(16, 16, 0, 16, 16, 16);
    glow.addColorStop(0, "rgba(255, 246, 214, 1)");
    glow.addColorStop(0.3, "rgba(255, 205, 96, 0.7)");
    glow.addColorStop(1, "rgba(255, 180, 40, 0)");
    context.fillStyle = glow;
    context.fillRect(0, 0, 32, 32);
  }
  const positions: number[] = [];
  for (let index = 0; index < 90; index += 1) {
    const angle = Math.random() * TURN;
    const radius = 1.08 + Math.random() * 0.2;
    positions.push(Math.cos(angle) * radius, (Math.random() - 0.5) * 0.7, Math.sin(angle) * radius);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  const texture = new CanvasTexture(spark);
  const material = new PointsMaterial({ map: texture, size: 0.055, transparent: true, depthWrite: false, blending: AdditiveBlending });
  const points = new Points(geometry, material);
  points.rotation.z = 0.32;
  points.rotation.x = 0.3;
  return {
    points,
    release: () => {
      geometry.dispose();
      texture.dispose();
      material.dispose();
    },
  };
}

export function mountMedallion(container: HTMLElement, options: MedallionOptions): MedallionHandle {
  const { reduceMotion, onReady, onFail } = options;
  const renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
  let ratio = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(ratio);
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  container.appendChild(canvas);

  const scene = new Scene();
  const camera = new PerspectiveCamera(26, 1, 0.1, 30);
  camera.position.z = 6;

  const pmrem = new PMREMGenerator(renderer);
  const { studio, release } = createStudio();
  const environment = pmrem.fromScene(studio, 0.025);
  release();
  pmrem.dispose();
  scene.environment = environment.texture;

  const key = new DirectionalLight("#fff0cf", 1.6);
  key.position.set(-2.5, 3.5, 5);
  scene.add(key);

  const medallion = createMedallion();
  scene.add(medallion);
  const dust = createDust();
  scene.add(dust.points);

  const pointer = { x: 0, y: 0 };
  const tilt = { x: 0, y: 0 };
  const drag = { active: false, x: 0, y: 0 };
  let spin = reduceMotion ? 0 : -TURN * 1.5;
  let velocity = 0;
  let lean = 0;
  let clock = 0;
  let nextTurn = 11;
  let target = 0;
  let frame = 0;
  let previous = 0;
  let active = true;
  let ready = false;
  let failed = false;
  let samples = 0;
  let sampleTime = 0;

  const draw = () => {
    const sway = reduceMotion ? -0.28 : Math.sin(clock * 0.62) * 0.3;
    medallion.rotation.y = spin + sway + tilt.x * 0.42;
    medallion.rotation.x = (reduceMotion ? 0.1 : Math.sin(clock * 0.47) * 0.08) + tilt.y * 0.3 + lean;
    medallion.position.y = reduceMotion ? 0 : Math.sin(clock * 0.9) * 0.03;
    dust.points.rotation.y = clock * 0.22;
    renderer.render(scene, camera);
    if (!ready) {
      ready = true;
      onReady();
    }
  };

  const stop = () => {
    window.cancelAnimationFrame(frame);
    frame = 0;
    previous = 0;
  };

  // Si el equipo no da abasto bajo la resolución; si aun así no alcanza, vuelvo a la imagen.
  const measure = (elapsed: number) => {
    if (elapsed > 0.5) return;
    samples += 1;
    if (samples <= 5) return;
    sampleTime += elapsed;
    if (samples < 45) return;
    const average = sampleTime / (samples - 5);
    samples = 0;
    sampleTime = 0;
    if (average < 0.034) return;
    if (ratio > 1) {
      ratio = 1;
      renderer.setPixelRatio(ratio);
      return;
    }
    if (average > 0.07) {
      failed = true;
      stop();
      onFail();
    }
  };

  const tick = (now: number) => {
    const elapsed = previous ? (now - previous) / 1000 : 0;
    previous = now;
    const delta = Math.min(elapsed, 0.05);
    clock += delta;
    if (!drag.active) {
      if (Math.abs(velocity) > 0.9) {
        // Conservo el impulso del arrastre y luego lo dejo caer en la cara más cercana.
        spin += velocity * delta;
        velocity *= Math.exp(-1.5 * delta);
        target = Math.round((spin + velocity * 0.35) / Math.PI) * Math.PI;
        nextTurn = clock + 11;
      } else {
        velocity = 0;
        if (clock > nextTurn) {
          target += TURN;
          nextTurn = clock + 13;
        }
        spin += (target - spin) * (1 - Math.exp(-2.1 * delta));
      }
      lean += (0 - lean) * (1 - Math.exp(-3 * delta));
    }
    const ease = 1 - Math.exp(-5 * delta);
    tilt.x += (pointer.x - tilt.x) * ease;
    tilt.y += (pointer.y - tilt.y) * ease;
    draw();
    measure(elapsed);
    if (!failed && active) frame = window.requestAnimationFrame(tick);
  };

  const start = () => {
    if (frame || failed || reduceMotion || !active) return;
    frame = window.requestAnimationFrame(tick);
  };

  const resize = () => {
    const size = Math.round(container.clientWidth);
    if (!size) return;
    renderer.setSize(size, size, false);
    if (reduceMotion || !frame) draw();
  };
  const observer = new ResizeObserver(resize);

  const onPointerMove = (event: PointerEvent) => {
    if (drag.active) {
      const moveX = event.clientX - drag.x;
      const moveY = event.clientY - drag.y;
      drag.x = event.clientX;
      drag.y = event.clientY;
      spin += moveX * 0.012;
      velocity = velocity * 0.6 + moveX * 0.012 * 60 * 0.4;
      lean = Math.min(Math.max(lean + moveY * 0.006, -0.6), 0.6);
      if (reduceMotion) draw();
      return;
    }
    if (reduceMotion || event.pointerType === "touch") return;
    pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
  };
  const onPointerDown = (event: PointerEvent) => {
    if (event.button !== 0) return;
    drag.active = true;
    drag.x = event.clientX;
    drag.y = event.clientY;
    velocity = 0;
    container.setPointerCapture(event.pointerId);
  };
  const onPointerUp = () => {
    if (!drag.active) return;
    drag.active = false;
    target = Math.round(spin / Math.PI) * Math.PI;
    velocity = Math.min(Math.max(velocity, -16), 16);
  };
  const onContextLost = (event: Event) => {
    event.preventDefault();
    failed = true;
    stop();
    onFail();
  };

  const settings = { passive: true } as const;
  window.addEventListener("pointermove", onPointerMove, settings);
  container.addEventListener("pointerdown", onPointerDown);
  container.addEventListener("pointerup", onPointerUp);
  container.addEventListener("pointercancel", onPointerUp);
  canvas.addEventListener("webglcontextlost", onContextLost);
  start();
  observer.observe(container);

  return {
    setActive: (value) => {
      active = value;
      if (value) start();
      else stop();
    },
    dispose: () => {
      failed = true;
      stop();
      observer.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerdown", onPointerDown);
      container.removeEventListener("pointerup", onPointerUp);
      container.removeEventListener("pointercancel", onPointerUp);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      medallion.traverse((item) => {
        if (!(item instanceof Mesh)) return;
        item.geometry.dispose();
        (item.material as Material).dispose();
      });
      dust.release();
      environment.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
