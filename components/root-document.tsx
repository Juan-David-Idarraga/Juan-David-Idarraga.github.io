import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SITE_URL } from "@/lib/constants";
import type { Locale } from "@/lib/translate";
import "@/app/globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const texts = {
  es: {
    title: "Juan David Idarraga Bolaños | Desarrollador Full-Stack y Móvil",
    description: "Portafolio profesional de Juan David Idarraga, desarrollador de software especializado en sistemas POS, plataformas web, aplicaciones móviles, bases de datos, operaciones empresariales y análisis de datos.",
    imageAlt: "Juan David Idarraga Bolaños — Tecnología aplicada a problemas reales",
    ogLocale: "es_CL",
    path: "/",
  },
  en: {
    title: "Juan David Idarraga Bolaños | Full-Stack & Mobile Developer",
    description: "Professional portfolio of Juan David Idarraga, software developer specialising in POS systems, web platforms, mobile apps, databases, business operations and data analysis.",
    imageAlt: "Juan David Idarraga Bolaños — Technology applied to real problems",
    ogLocale: "en_US",
    path: "/en/",
  },
};

export function buildMetadata(locale: Locale): Metadata {
  const { title, description, imageAlt, ogLocale, path } = texts[locale];
  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    alternates: { canonical: path, languages: { es: "/", en: "/en/" } },
    openGraph: {
      title,
      description,
      type: "website",
      locale: ogLocale,
      siteName: "Juan David Idarraga Bolaños",
      images: [{ url: "/og.jpg", width: 1746, height: 910, alt: imageAlt }],
    },
    twitter: { card: "summary_large_image", title, description, images: ["/og.jpg"] },
    icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
  };
}

export function RootDocument({ locale, children }: Readonly<{ locale: Locale; children: React.ReactNode }>) {
  return (
    <html lang={locale} suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        {children}
      </body>
    </html>
  );
}
