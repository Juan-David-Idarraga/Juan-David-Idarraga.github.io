"use client";

import { Fragment, useState } from "react";
import { projects, technologies } from "@/data/portfolio";
import { useLocale } from "@/lib/i18n";
import { projectName } from "@/lib/projects";
import type { Project, Technology } from "@/types/portfolio";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";

const categories = [...new Set(technologies.map((technology) => technology.category))];
const levels = [...new Set(technologies.map((technology) => technology.level))];
const levelClass: Record<Technology["level"], string> = {
  "Uso principal": "main",
  "Experiencia práctica": "practice",
  "En aprendizaje": "learning",
  "Exploración actual": "learning",
};

export function TechnologiesSection({ onOpenProject }: { onOpenProject: (project: Project) => void }) {
  const { t } = useLocale();
  const [selected, setSelected] = useState(technologies[0]);
  const usedIn = projects.filter((project) => project.stack.includes(selected.name));

  // La ficha va justo después de su grupo: en pantallas anchas la hoja de estilos la lleva a la derecha.
  const detail = (
    <div className="tech__detail" aria-live="polite">
      <h3>{t(selected.name)}</h3>
      <span className={`tech__level tech__level--${levelClass[selected.level]}`}>{t(selected.level)}</span>
      <p>{t(selected.detail)}</p>
      {usedIn.length ? (
        <div className="tech__projects">
          <h4>{t("Proyectos donde la uso")}</h4>
          {usedIn.map((project) => <button type="button" key={project.id} onClick={() => onOpenProject(project)}>{projectName(t(project.title))}</button>)}
        </div>
      ) : null}
    </div>
  );

  return (
    <section className="section section--technologies" id="tecnologias">
      <div className="section-shell">
        <Reveal><SectionHeading eyebrow={t("04 · Capacidades")} figure="datos" title={t("Stack tecnológico")} description={t("Las herramientas con las que trabajo, por área. Elige una para ver cómo la uso y en qué proyectos.")} /></Reveal>
        <div className="tech">
          <ul className="tech__legend" aria-label={t("Niveles")}>{levels.map((level) => <li className={`tech__level tech__level--${levelClass[level]}`} key={level}>{t(level)}</li>)}</ul>
          {categories.map((category) => (
            <Fragment key={category}>
              <div className="tech__group">
                <h3>{t(category)}</h3>
                <div>
                  {technologies.filter((technology) => technology.category === category).map((technology) => (
                    <button type="button" className={`tech__tool tech__tool--${levelClass[technology.level]}`} key={technology.name} aria-pressed={technology === selected} onClick={() => setSelected(technology)}>{t(technology.name)}</button>
                  ))}
                </div>
              </div>
              {category === selected.category ? detail : null}
            </Fragment>
          ))}
        </div>
      </div>
    </section>
  );
}
