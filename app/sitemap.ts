import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants";

// Creo el mapa del sitio al compilar porque el portafolio no necesita datos por solicitud.
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [SITE_URL, `${SITE_URL}/en/`].map((url) => ({ url, lastModified: new Date(), changeFrequency: "monthly", priority: 1 }));
}
