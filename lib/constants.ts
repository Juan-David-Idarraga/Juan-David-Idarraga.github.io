import { contactInfo } from "@/data/portfolio";

// Reúno aquí las rutas y enlaces calculados para no repetirlos en los componentes.
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const whatsappUrl = (message: string) =>
  `https://wa.me/${contactInfo.whatsappNumber}?text=${encodeURIComponent(message)}`;

export const CV_PATH = "/documents/cv-juan-david-idarraga.pdf";
export const CV_WORD_PATH = "/documents/cv-juan-david-idarraga.docx";
