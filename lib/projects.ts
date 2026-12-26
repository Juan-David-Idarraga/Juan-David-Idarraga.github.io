import type { Project } from "@/types/portfolio";
import type { Locale } from "@/lib/translate";

// Las portadas llevan texto, así que hay una por idioma. En teléfonos uso una versión sin texto pequeño.
export const coverFor = (project: Project, version: Locale | "movil") => `/covers/${project.cover}-${version}.webp`;

export const projectName = (title: string) => title.split(" · ")[0];

const interfaceTools = new Set(["React", "TypeScript", "JavaScript", "Vite", "Tailwind CSS", "Zustand", "React Native", "Expo", "TanStack Query", "HTML5", "CSS3", "Three.js", "Next.js", "Electron"]);
const dataTools = new Set(["Supabase", "PostgreSQL", "PostGIS", "Node.js", "Express"]);

export function groupStack(stack: string[]) {
  return [
    { name: "Interfaz", tools: stack.filter((tool) => interfaceTools.has(tool)) },
    { name: "Datos y servidor", tools: stack.filter((tool) => dataTools.has(tool)) },
    { name: "Servicios e integraciones", tools: stack.filter((tool) => !interfaceTools.has(tool) && !dataTools.has(tool)) },
  ].filter((group) => group.tools.length);
}
