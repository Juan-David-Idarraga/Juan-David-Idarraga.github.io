import { english } from "@/data/en";

export type Locale = "es" | "en";

// El español es el texto original; en inglés busco su traducción y, si falta, muestro el español.
export const translate = (locale: Locale, text: string) => (locale === "en" ? english[text] ?? text : text);
