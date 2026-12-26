// Genera las portadas de los proyectos en public/covers: español, inglés y una versión móvil sin texto.
// Uso: node scripts/portadas.mjs [slug]   (necesita Google Chrome; en otra ruta, define CHROME_PATH)
import { execFile } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { promisify } from "node:util";
import sharp from "sharp";

const run = promisify(execFile);
const chrome = process.env.CHROME_PATH ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const root = new URL("../", import.meta.url);
const file = (path) => new URL(path, root).href;

const device = (src, style) => `<div class="device" style="${style}"><img src="${file(src)}"></div>`;
// Estas portadas conservan mis maquetas originales; la plantilla solo reemplaza el texto.
const art = (slug) => `<img class="art" src="${file(`assets/portadas/${slug}.webp`)}">`;

// El chat repite, resumidos, los mensajes de la demostración real del chatbot.
const chat = `<div class="device chat"><header>Asistente de pedidos<small>Demostración</small></header>
<p>Para el reparto escribe el nombre del local, la dirección y la comuna.</p><p class="me">Av. Los Copihues 123</p>
<p>¿Qué día lo recibes?</p><p class="me">martes</p><p>¡Anotado! Tu solicitud N° 1 por $47.140 queda por confirmar.</p></div>`;

const covers = [
  { slug: "hugointer-crm", bg: "#0d5a38", accent: "#b9f5cf", title: "HugoInter<br>CRM", es: "Un chatbot con IA que toma pedidos y un CRM que los ordena.", en: "An AI chatbot that takes orders and a CRM that sorts them.", tags: ["React", "Supabase", "Groq (IA)"], tagsEn: ["React", "Supabase", "Groq (AI)"], visual: device("public/projects/hugointer-crm/hoy.webp", "left:540px;top:200px;width:560px") + chat },
  { slug: "burger-house", bg: "#131210", accent: "#fdc526", title: "Burger House", es: "Kiosco de autoservicio, cocina en vivo y cierre de caja.", en: "Self-service kiosk, live kitchen and till closing.", tags: ["React", "TypeScript", "Supabase"], visual: art("burger-house") },
  { slug: "helpet", bg: "#f6e5c7", accent: "#b42d56", ink: "#3d2a24", title: "HelPet", es: "Mascotas perdidas, cuidado y comunidad en Chile.", en: "Lost pets, care and community in Chile.", tags: ["React Native", "Expo", "PostGIS"], visual: art("helpet") },
  { slug: "fundacion-reiki", bg: "#1d241c", accent: "#d9b04c", title: "Fundación Reiki", es: "Sitio institucional y aula en línea.", en: "Institutional site and online classroom.", tags: ["Next.js", "Supabase", "Vercel"], visual: art("fundacion-reiki") },
  { slug: "bus-del-sabor", bg: "#0b1530", accent: "#22d3ee", title: "Bus del Sabor", es: "Punto de venta de escritorio con cocina en red local.", en: "Desktop point of sale with a kitchen on the local network.", tags: ["Electron", "Node.js", "PostgreSQL"], visual: art("bus-del-sabor") },
  { slug: "the-office", bg: "#1e2037", accent: "#ffc34d", title: "The Office", es: "Un museo y una oficina en 3D con robots que ayudan.", en: "A 3D museum and office with robots that help.", tags: ["Three.js", "JavaScript"], visual: art("the-office") },
  { slug: "family-waffles", bg: "#4a2414", accent: "#ffc93c", title: "Family Waffles", es: "Venta, cocina y cierre de caja en un mismo flujo.", en: "Sales, kitchen and till closing in a single flow.", tags: ["Caja", "Cocina", "Móvil"], tagsEn: ["Till", "Kitchen", "Mobile"], visual: device("public/projects/family-waffles-pos/ventas-catalogo.webp", "left:560px;top:150px;width:670px") + device("public/projects/family-waffles-pos/cocina-mobile.webp", "left:1074px;top:236px;width:176px;height:330px;border-radius:24px") },
  { slug: "interagro", bg: "#b41420", accent: "#ffd9a0", title: "Interagro", es: "Pedidos para negocios, confirmados por WhatsApp.", en: "Business orders, confirmed over WhatsApp.", tags: ["Next.js", "Zustand", "Supabase"], visual: art("interagro") },
  { slug: "iara", bg: "#5b2326", accent: "#f3c9c9", title: "IARA", es: "Un atelier de confección a medida, contado como revista.", en: "A made-to-measure atelier, told like a magazine.", tags: ["HTML", "CSS", "JavaScript"], visual: art("iara") },
  { slug: "la-pila", bg: "#1f4a24", accent: "#d8ef6e", title: "La Pila", es: "Arma tu hamburguesa en 3D, capa por capa.", en: "Build your burger in 3D, layer by layer.", tags: ["Three.js", "JavaScript"], visual: device("assets/portadas/la-pila-capas.webp", "left:560px;top:130px;width:650px") + device("public/projects/la-pila/movil.webp", "left:1062px;top:250px;width:186px;height:390px;border-radius:24px") },
];

const page = ({ bg, accent, ink = "#fff", title, visual }, text, tags) => `<!doctype html><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rubik:wght@400;500;700&display=block">
<style>*{box-sizing:border-box;margin:0}body{position:relative;width:1280px;height:720px;overflow:hidden;background:${bg};color:${ink};font-family:Rubik,"Segoe UI",sans-serif}
.art{position:absolute;inset:0;clip-path:inset(0 0 0 534px)}
.text{position:absolute;top:50%;left:60px;width:450px;transform:translateY(-50%)}
h1{color:${accent};font-size:58px;line-height:1.05;letter-spacing:-.5px}.text p{margin:18px 0 26px;font-size:30px;line-height:1.32}
.tags{display:flex;flex-wrap:wrap;gap:10px}.tags span{padding:6px 15px;border:2px solid ${accent};border-radius:99px;font-size:19px;font-weight:500}
.device{position:absolute;overflow:hidden;border:5px solid #fff;border-radius:18px;background:#fff;box-shadow:0 24px 50px #0006}.device img{display:block;width:100%}
.chat{top:76px;left:860px;width:380px;padding-bottom:22px;border-radius:34px;background:#efe9e1;color:#1c2b26;font-size:22px;line-height:1.3}
.chat header{padding:18px 22px;background:#0d7a6b;color:#fff;font-weight:700}.chat small{display:block;font-size:16px;font-weight:400}
.chat p{max-width:292px;margin:13px 16px 0;padding:12px 15px;border-radius:14px;background:#fff}.chat .me{width:max-content;margin-left:auto;background:#d5fbd0}</style>
${visual}<div class="text"><h1>${title}</h1><p>${text}</p><div class="tags">${tags.map((tag) => `<span>${tag}</span>`).join("")}</div></div>`;

const only = process.argv[2];
await Promise.all([0, 1].map(async (lane) => {
  const folder = await mkdtemp(join(tmpdir(), "portadas-"));
  const shot = async (html) => {
    const source = join(folder, "portada.html");
    const target = join(folder, "portada.png");
    await writeFile(source, html);
    await run(chrome, ["--headless=new", "--disable-gpu", "--hide-scrollbars", `--user-data-dir=${join(folder, "perfil")}`, "--virtual-time-budget=5000", "--window-size=1280,720", `--screenshot=${target}`, pathToFileURL(source).href], { timeout: 40000 });
    return sharp(target).toBuffer();
  };
  const save = (image, name) => image.webp({ quality: 84 }).toFile(new URL(`public/covers/${name}.webp`, root).pathname.replace(/^\/([A-Z]:)/i, "$1"));
  const pending = covers.filter((cover, index) => index % 2 === lane && (!only || cover.slug === only));
  for (const cover of pending) {
    const spanish = await shot(page(cover, cover.es, cover.tags));
    await save(sharp(spanish), `${cover.slug}-es`);
    await save(sharp(spanish).extract({ left: 535, top: 40, width: 745, height: 640 }), `${cover.slug}-movil`);
    await save(sharp(await shot(page(cover, cover.en, cover.tagsEn ?? cover.tags))), `${cover.slug}-en`);
  }
  await rm(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}));
console.log("Portadas listas en public/covers");
