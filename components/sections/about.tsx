"use client";

import { FileText } from "lucide-react";
import { certifications, languages, personalInfo } from "@/data/portfolio";
import { useLocale } from "@/lib/i18n";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";

export function AboutSection({ onOpenCv }: { onOpenCv: () => void }) {
  const { t } = useLocale();
  const facts = [
    ...personalInfo.facts.map((fact) => ({ label: fact.label, values: fact.values.map(t) })),
    { label: "Certificación", values: certifications.map((item) => `${t(item.name)}, ${item.issuer}`) },
    { label: "Idiomas", values: languages.map((language) => `${t(language.name)}: ${t(language.label).toLowerCase()}`) },
  ];

  return (
    <section className="section section--about" id="sobre-mi">
      <div className="section-shell">
        <Reveal><SectionHeading eyebrow={t("01 · Perfil")} title={t("Ingeniería que entiende la operación")} description={t("No se trata solo de escribir código: se trata de comprender qué debe mejorar y construir la herramienta adecuada.")} /></Reveal>
        <div className="about">
          <div className="about__story">
            {personalInfo.about.map((paragraph) => <p key={paragraph}>{t(paragraph)}</p>)}
            <blockquote>{t(personalInfo.differentiator)}</blockquote>
          </div>
          <div className="about__facts">
            <dl>
              {facts.map((fact) => (
                <div key={fact.label}><dt>{t(fact.label)}</dt>{fact.values.map((value) => <dd key={value}>{value}</dd>)}</div>
              ))}
            </dl>
            <div className="about__actions">
              <button className="button button--ghost" type="button" onClick={onOpenCv}><FileText size={17} /> {t("Ver CV")}</button>
              <span className="availability">{t("Disponible para nuevos desafíos")}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
