import { BufferAttribute, BufferGeometry, Color, NormalBlending, OrthographicCamera, Points, Scene, ShaderMaterial, Vector2, WebGLRenderer } from "three";
import { colorCounts, PARTICLE_COLORS, sampleFigure, type FigureName } from "@/lib/particle-figures";

export type ParticleHandle = { setActive: (active: boolean) => void; dispose: () => void };

// Todo se calcula en píxeles de la ventana: así cada figura cae exactamente sobre su espacio en la página.
const vertexShader = `
attribute vec3 scatter; attribute vec3 tint; attribute float seed;
uniform vec2 view; uniform vec2 center; uniform float size; uniform float morph; uniform float yaw; uniform float tilt; uniform float travel; uniform float ratio;
varying vec3 vTint; varying float vAlpha;
void main() {
  float near = 0.35 + seed * 0.65;
  float m = smoothstep(seed * 0.4, seed * 0.4 + 0.6, morph) * step(0.0, scatter.z);
  float c = cos(yaw), s = sin(yaw), ct = cos(tilt), st = sin(tilt);
  vec3 turned = vec3(position.x * c + position.z * s, position.y, position.z * c - position.x * s);
  turned = vec3(turned.x, turned.y * ct - turned.z * st, turned.y * st + turned.z * ct);
  float lens = 3.4 / (3.4 + turned.z);
  vec2 shaped = center + turned.xy * size * lens;
  vec2 free = vec2(scatter.x, mod(scatter.y - travel * near, 1.0)) * (view + 40.0) - 20.0;
  vec2 swirl = vec2(sin(seed * 40.0), cos(seed * 57.0)) * sin(m * 3.1416) * size * 0.3;
  vec2 spot = mix(free, shaped, m) + swirl;
  gl_Position = vec4(spot.x / view.x * 2.0 - 1.0, 1.0 - spot.y / view.y * 2.0, 0.0, 1.0);
  gl_PointSize = mix(1.0 + near * 1.1, (1.5 + seed) * lens, m) * ratio;
  vTint = tint;
  float star = step(scatter.z, 0.05) * (0.18 + near * 0.36);
  vAlpha = mix(star, 0.72 + seed * 0.28, m);
}`;
const fragmentShader = `
varying vec3 vTint; varying float vAlpha;
void main() {
  float edge = 1.0 - smoothstep(0.32, 0.5, length(gl_PointCoord - 0.5));
  if (vAlpha * edge < 0.01) discard;
  gl_FragColor = vec4(vTint, vAlpha * edge);
}`;

export function mountParticles(host: HTMLElement, { still }: { still: boolean }): ParticleHandle {
  const phone = window.innerWidth < 760;
  const total = phone ? 2600 : 7500;
  const ratio = Math.min(window.devicePixelRatio || 1, phone ? 1.25 : 1.5);
  const renderer = new WebGLRenderer({ alpha: true, antialias: false, powerPreference: "low-power" });
  renderer.setPixelRatio(ratio);
  host.append(renderer.domElement);

  // Además de las partículas que arman figuras, dejo un grupo fijo de estrellas para el fondo.
  const stars = phone ? 110 : 260;
  const all = total + stars;
  const random = (size: number) => new BufferAttribute(Float32Array.from({ length: all * size }, Math.random), size);
  const scatter = random(3);
  for (let index = total; index < all; index += 1) scatter.setZ(index, -1);
  const tints = new Float32Array(all * 3).fill(0.85);
  let cursor = 0;
  colorCounts(total).forEach((count, layer) => {
    // El sombreador escribe el color directo en pantalla, por eso evito la conversión a espacio lineal.
    const color = new Color().setStyle(PARTICLE_COLORS[layer], "srgb-linear");
    for (const end = cursor + count; cursor < end; cursor += 1) color.toArray(tints, cursor * 3);
  });
  const cache = new Map<FigureName, Float32Array>();
  const pointsOf = (name: FigureName) => {
    const saved = cache.get(name) ?? sampleFigure(name, total);
    cache.set(name, saved);
    return saved;
  };
  const geometry = new BufferGeometry();
  const position = new BufferAttribute(new Float32Array(all * 3), 3);
  geometry.setAttribute("position", position);
  geometry.setAttribute("scatter", scatter);
  geometry.setAttribute("seed", random(1));
  geometry.setAttribute("tint", new BufferAttribute(tints, 3));
  const uniforms = { view: { value: new Vector2(1, 1) }, center: { value: new Vector2() }, size: { value: 1 }, morph: { value: 0 }, yaw: { value: 0 }, tilt: { value: 0 }, travel: { value: 0 }, ratio: { value: ratio } };
  const material = new ShaderMaterial({ vertexShader, fragmentShader, uniforms, transparent: true, depthTest: false, depthWrite: false, blending: NormalBlending });
  const cloud = new Points(geometry, material);
  cloud.frustumCulled = false;
  const scene = new Scene().add(cloud);
  const camera = new OrthographicCamera();

  const slots = Array.from(document.querySelectorAll<HTMLElement>("[data-figure]"));
  let current: HTMLElement | null = null;
  let active = true;
  let frame = 0;
  let last = 0;
  let lean = 0;
  let leanTarget = 0;

  const resize = () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    uniforms.view.value.set(window.innerWidth, window.innerHeight);
    wake();
  };

  const draw = (time: number) => {
    frame = 0;
    if (!active) return;
    const delta = Math.min((time - last) / 1000, 0.2);
    last = time;
    const middle = window.innerHeight / 2;
    let nearest: HTMLElement | null = null;
    let distance = Infinity;
    for (const slot of slots) {
      const bounds = slot.getBoundingClientRect();
      const gap = Math.abs(bounds.top + bounds.height / 2 - middle);
      if (gap < distance) { distance = gap; nearest = slot; }
    }
    // La figura está completa cerca del centro de la ventana y se deshace al alejarse.
    const wanted = nearest === current || !current ? Math.min(Math.max(1.75 - distance / (window.innerHeight * 0.38), 0), 1) : 0;
    const morph = uniforms.morph;
    morph.value = still ? Math.round(wanted) : morph.value + (wanted - morph.value) * (1 - Math.exp(-delta * 5));
    if (Math.abs(wanted - morph.value) < 0.002) morph.value = wanted;
    let swapped = false;
    if (nearest && nearest !== current && (still || !current || morph.value < 0.02)) {
      current = nearest;
      position.copyArray(pointsOf(nearest.dataset.figure as FigureName));
      position.needsUpdate = true;
      swapped = true;
    }
    if (current) {
      const bounds = current.getBoundingClientRect();
      uniforms.center.value.set(bounds.left + bounds.width / 2, bounds.top + bounds.height / 2);
      uniforms.size.value = Math.min(bounds.width, bounds.height) * 0.42;
    }
    lean += (leanTarget - lean) * (1 - Math.exp(-delta * 4));
    uniforms.yaw.value = still ? -0.12 : Math.sin(time / 2600) * 0.24 + lean;
    uniforms.tilt.value = still ? 0 : Math.sin(time / 3700) * 0.06;
    uniforms.travel.value = (window.scrollY / window.innerHeight) * 0.1;
    renderer.render(scene, camera);
    // Sin figura en pantalla no hay nada que animar: espero al próximo desplazamiento.
    if (swapped || (!still && (morph.value > 0 || wanted > 0))) wake();
  };
  const wake = () => {
    if (!frame && active) frame = window.requestAnimationFrame(draw);
  };
  const point = (event: PointerEvent) => {
    if (event.pointerType === "mouse") leanTarget = (event.clientX / window.innerWidth - 0.5) * 0.35;
  };
  const lost = (event: Event) => { event.preventDefault(); active = false; };
  const restored = () => { active = true; wake(); };

  window.addEventListener("resize", resize);
  window.addEventListener("scroll", wake, { passive: true });
  if (!still) window.addEventListener("pointermove", point, { passive: true });
  renderer.domElement.addEventListener("webglcontextlost", lost);
  renderer.domElement.addEventListener("webglcontextrestored", restored);
  resize();

  return {
    setActive: (next) => { active = next; wake(); },
    dispose: () => {
      active = false;
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("pointermove", point);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
