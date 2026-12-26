import { goldEmblem, silverEmblem, type EmblemShape } from "@/data/emblem";

export type FigureName = "logo" | "equipo" | "chat" | "datos" | "sobre";

export const PARTICLE_COLORS = ["#dfbd4f", "#d9d8d4", "#18d0ee"];
// Proporción de oro, plata y celeste. Cada partícula conserva su color en todas las figuras.
const SHARES = [0.55, 0.31, 0.14];
const SIZE = 420;
const UNIT = SIZE / 2.5;

type Pen = CanvasRenderingContext2D;
type Point = [number, number];

const line = (pen: Pen, ...points: Point[]) => {
  pen.beginPath();
  points.forEach(([x, y], index) => (index ? pen.lineTo(x, y) : pen.moveTo(x, y)));
  pen.stroke();
};
const dot = (pen: Pen, x: number, y: number, radius: number) => {
  pen.beginPath();
  pen.arc(x, y, radius, 0, Math.PI * 2);
  pen.fill();
};
const arc = (pen: Pen, radius: number, from: number, to: number) => {
  pen.beginPath();
  pen.arc(0, 0, radius, from, to);
  pen.stroke();
};
const box = (pen: Pen, x: number, y: number, width: number, height: number, radius: number) => {
  pen.beginPath();
  pen.roundRect(x, y, width, height, radius);
  pen.stroke();
};
const emblem = (pen: Pen, shapes: EmblemShape[]) => shapes.forEach(({ outline, holes }) => {
  pen.beginPath();
  [outline, ...holes].forEach((ring) => {
    ring.forEach(([x, y], index) => (index ? pen.lineTo(x, -y) : pen.moveTo(x, -y)));
    pen.closePath();
  });
  pen.fill("evenodd");
});

const network: Point[] = [[0.38, -0.62], [0.86, -0.2], [0.72, 0.42], [0.2, 0.72]];

// Dibujo cada figura en tres capas (oro, plata y celeste) y después la convierto en puntos.
const drawings: Record<FigureName, Array<(pen: Pen) => void>> = {
  logo: [
    (pen) => { emblem(pen, goldEmblem.base); pen.lineWidth = 0.07; arc(pen, 1, 1.7, 4.7); },
    (pen) => { emblem(pen, silverEmblem.base); pen.lineWidth = 0.07; arc(pen, 1, -1.55, 1.65); },
    (pen) => { pen.lineWidth = 0.015; arc(pen, 1.12, 0, Math.PI * 2); },
  ],
  equipo: [
    (pen) => { pen.lineWidth = 0.07; box(pen, -1.05, -0.72, 1.6, 1.04, 0.09); line(pen, [-0.25, 0.32], [-0.25, 0.6]); line(pen, [-0.6, 0.62], [0.1, 0.62]); pen.clearRect(0.4, -0.4, 0.66, 1.2); },
    (pen) => { pen.lineWidth = 0.06; box(pen, 0.45, -0.35, 0.56, 1.1, 0.11); line(pen, [0.65, 0.65], [0.81, 0.65]); },
    (pen) => { pen.lineWidth = 0.055; line(pen, [-0.86, -0.5], [-0.3, -0.5]); line(pen, [-0.86, -0.3], [-0.05, -0.3]); line(pen, [-0.86, -0.1], [-0.45, -0.1]); line(pen, [0.58, -0.15], [0.88, -0.15]); line(pen, [0.58, 0.02], [0.8, 0.02]); },
  ],
  chat: [
    (pen) => { pen.lineWidth = 0.07; box(pen, -1, -0.8, 1.45, 0.92, 0.24); line(pen, [-0.75, 0.12], [-0.8, 0.42], [-0.4, 0.12]); },
    (pen) => { pen.lineWidth = 0.06; box(pen, -0.1, 0.28, 1.1, 0.55, 0.2); line(pen, [0.75, 0.83], [0.86, 1.02], [0.5, 0.83]); },
    (pen) => { [-0.6, -0.28, 0.04].forEach((x) => dot(pen, x, -0.34, 0.09)); pen.lineWidth = 0.05; line(pen, [0.12, 0.55], [0.74, 0.55]); },
  ],
  datos: [
    (pen) => { pen.lineWidth = 0.05; [-0.62, -0.2, 0.22, 0.64].forEach((y) => { pen.beginPath(); pen.ellipse(-0.45, y, 0.5, 0.17, 0, 0, Math.PI * 2); pen.stroke(); }); line(pen, [-0.95, -0.62], [-0.95, 0.64]); line(pen, [0.05, -0.62], [0.05, 0.64]); },
    (pen) => { pen.lineWidth = 0.028; network.forEach((node) => line(pen, [0.05, 0], node)); line(pen, ...network); },
    (pen) => network.forEach(([x, y]) => dot(pen, x, y, 0.11)),
  ],
  sobre: [
    (pen) => { pen.lineWidth = 0.07; box(pen, -1, -0.62, 2, 1.3, 0.1); },
    (pen) => { pen.lineWidth = 0.05; line(pen, [-0.95, -0.55], [0, 0.18], [0.95, -0.55]); line(pen, [-0.93, 0.62], [-0.28, 0]); line(pen, [0.93, 0.62], [0.28, 0]); },
    (pen) => dot(pen, 0, 0.16, 0.12),
  ],
};

// Devuelve cuántas partículas corresponden a cada color; la suma siempre es el total.
export function colorCounts(total: number) {
  const gold = Math.round(total * SHARES[0]);
  const silver = Math.round(total * SHARES[1]);
  return [gold, silver, total - gold - silver];
}

// Puntos de la figura en coordenadas de -1,25 a 1,25, con "y" hacia abajo.
export function sampleFigure(name: FigureName, total: number) {
  const points = new Float32Array(total * 3);
  const depth = name === "logo" ? 0.035 : 0.1;
  let cursor = 0;
  colorCounts(total).forEach((count, layer) => {
    const canvas = document.createElement("canvas");
    canvas.width = SIZE;
    canvas.height = SIZE;
    const pen = canvas.getContext("2d", { willReadFrequently: true });
    if (!pen) return;
    pen.translate(SIZE / 2, SIZE / 2);
    pen.scale(UNIT, UNIT);
    pen.lineCap = "round";
    pen.lineJoin = "round";
    pen.fillStyle = "#fff";
    pen.strokeStyle = "#fff";
    drawings[name][layer](pen);
    const pixels = pen.getImageData(0, 0, SIZE, SIZE).data;
    const filled = (index: number) => pixels[index * 4 + 3] > 120;
    const candidates: number[] = [];
    for (let y = 3; y < SIZE - 3; y += 1) {
      for (let x = 3; x < SIZE - 3; x += 1) {
        const index = y * SIZE + x;
        if (!filled(index)) continue;
        // En el logo cargo más puntos en los bordes para que las letras se distingan.
        const edge = name === "logo" && !(filled(index - 3) && filled(index + 3) && filled(index - 3 * SIZE) && filled(index + 3 * SIZE));
        for (let copy = edge ? 8 : 1; copy > 0; copy -= 1) candidates.push(index);
      }
    }
    for (let step = 0; step < count; step += 1, cursor += 1) {
      const index = candidates[Math.floor(Math.random() * candidates.length)] ?? 0;
      points[cursor * 3] = ((index % SIZE) + Math.random() - SIZE / 2) / UNIT;
      points[cursor * 3 + 1] = (Math.floor(index / SIZE) + Math.random() - SIZE / 2) / UNIT;
      points[cursor * 3 + 2] = (Math.random() < 0.7 ? Math.sign(Math.random() - 0.5) : Math.random() * 2 - 1) * depth;
    }
  });
  return points;
}

// Versión fija para navegadores sin WebGL: dibuja la figura una sola vez en su espacio.
export function drawStaticFigure(slot: HTMLElement, name: FigureName) {
  const size = Math.min(slot.clientWidth, slot.clientHeight);
  const canvas = document.createElement("canvas");
  canvas.width = size * 2;
  canvas.height = size * 2;
  canvas.style.width = `${size}px`;
  const pen = canvas.getContext("2d");
  if (!pen || !size) return;
  const total = 3600;
  const points = sampleFigure(name, total);
  let cursor = 0;
  colorCounts(total).forEach((count, layer) => {
    pen.fillStyle = PARTICLE_COLORS[layer];
    for (const end = cursor + count; cursor < end; cursor += 1) pen.fillRect(size + points[cursor * 3] * size * 0.82, size + points[cursor * 3 + 1] * size * 0.82, 2.2, 2.2);
  });
  slot.replaceChildren(canvas);
}
