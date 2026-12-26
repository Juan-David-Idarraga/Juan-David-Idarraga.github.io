"use client";

import { ArrowRight, BarChart3, Database, Layers3, LayoutDashboard, PanelTop, RefreshCw, Rocket, Smartphone, Sparkles, Store, Workflow, type LucideIcon } from "lucide-react";
import { services } from "@/data/portfolio";
import { useLocale } from "@/lib/i18n";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";

const icons: Record<string, LucideIcon> = {
  receipt: Store,
  browser: PanelTop,
  mobile: Smartphone,
  panel: LayoutDashboard,
  database: Database,
  workflow: Workflow,
  chart: BarChart3,
  rocket: Rocket,
  refresh: RefreshCw,
  spark: Sparkles,
};

export function ServicesSection() {
  const { t } = useLocale();
  return (
    <section className="section section--services" id="servicios">
      <div className="section-shell">
        <Reveal><SectionHeading eyebrow={t("05 · Servicios")} title={t("Soluciones que puedo desarrollar")} description={t("Qué resuelve cada una y en qué tipo de negocio se aplica.")} /></Reveal>
        <ul className="services">
          {services.map((service) => {
            const Icon = icons[service.icon] ?? Layers3;
            return (
              <li key={service.name}>
                <Icon size={26} strokeWidth={1.6} aria-hidden="true" />
                <div><h3>{t(service.name)}</h3><p>{t(service.description)}</p><small>{t(service.application)}</small></div>
              </li>
            );
          })}
        </ul>
        <a className="button button--gold" href="#contacto">{t("Iniciar proyecto")} <ArrowRight size={16} /></a>
      </div>
    </section>
  );
}
