"use client";

import { createContext, useContext } from "react";
import { translate, type Locale } from "@/lib/translate";

export type { Locale };

export const LocaleContext = createContext<Locale>("es");

export function useLocale() {
  const locale = useContext(LocaleContext);
  return { locale, t: (text: string) => translate(locale, text) };
}
