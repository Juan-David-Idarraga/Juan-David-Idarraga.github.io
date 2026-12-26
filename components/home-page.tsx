import { PortfolioSite } from "@/components/portfolio-site";
import { personalInfo, professionalLinks } from "@/data/portfolio";
import { SITE_URL } from "@/lib/constants";
import { translate, type Locale } from "@/lib/translate";

export function HomePage({ locale }: { locale: Locale }) {
  const t = (text: string) => translate(locale, text);
  // Publico estos datos estructurados para que los buscadores entiendan quién soy
  // y qué tipo de trabajo muestro en el portafolio.
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "Person",
      name: personalInfo.name,
      jobTitle: [t("Desarrollador Full-Stack & Móvil"), t("Analista de Datos")],
      email: "mailto:tecnologyofjota@gmail.com",
      address: { "@type": "PostalAddress", addressLocality: "Santiago", addressCountry: "CL" },
      knowsAbout: locale === "en" ? ["POS systems", "Web development", "Mobile apps", "Databases", "Data analysis"] : ["Sistemas POS", "Desarrollo web", "Aplicaciones móviles", "Bases de datos", "Análisis de datos"],
      url: SITE_URL,
      sameAs: professionalLinks.map((link) => link.href),
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: locale === "en" ? "Juan David Idarraga Bolaños portfolio" : "Portafolio de Juan David Idarraga Bolaños",
      url: SITE_URL,
      inLanguage: locale === "en" ? "en" : "es-CL",
    },
  ];
  const structuredDataJson = JSON.stringify(structuredData).replace(/</g, "\\u003c");

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: structuredDataJson }}
      />
      <PortfolioSite locale={locale} />
    </>
  );
}
