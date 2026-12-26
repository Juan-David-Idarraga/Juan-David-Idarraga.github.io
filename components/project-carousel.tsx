"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Code2, ExternalLink } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { coverFor, projectName } from "@/lib/projects";
import type { Project } from "@/types/portfolio";

type ProjectCarouselProps = {
  projects: Project[];
  enabled: boolean;
  onOpen: (project: Project) => void;
};

// Dos carruseles con un solo índice: la portada sube mientras la información baja.
// En teléfonos el CSS convierte cada proyecto en una sola tarjeta que se desliza hacia el lado.
export function ProjectCarousel({ projects, enabled, onOpen }: ProjectCarouselProps) {
  const { t, locale } = useLocale();
  const [current, setCurrent] = useState(0);
  const regionRef = useRef<HTMLDivElement>(null);
  const dragStart = useRef<number | null>(null);
  const total = projects.length;
  const half = Math.floor(total / 2);

  const step = (direction: number) => setCurrent((value) => (value + direction + total) % total);

  useEffect(() => {
    if (!enabled) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      const direction = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
      if (!direction || event.altKey || event.ctrlKey || event.metaKey) return;
      if ((event.target as HTMLElement).closest?.("input, textarea, select")) return;
      // Respondo a las flechas solo cuando el carrusel ocupa el centro de la ventana.
      const bounds = regionRef.current?.getBoundingClientRect();
      const middle = window.innerHeight / 2;
      if (!bounds || bounds.top > middle || bounds.bottom < middle) return;
      event.preventDefault();
      setCurrent((value) => (value + direction + total) % total);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [enabled, total]);

  const next = projects[(current + 1) % total];

  return (
    <div className="showcase" ref={regionRef} role="group" aria-roledescription="carousel" aria-label={t("Carrusel de proyectos")}>
      <div
        className="showcase__stage"
        onPointerDown={(event) => { dragStart.current = (event.target as HTMLElement).closest("a, button") ? null : event.clientX; }}
        onPointerCancel={() => { dragStart.current = null; }}
        onPointerUp={(event) => {
          if (dragStart.current === null) return;
          const distance = event.clientX - dragStart.current;
          dragStart.current = null;
          if (Math.abs(distance) > 48) step(distance < 0 ? 1 : -1);
        }}
      >
        {projects.map((project, index) => {
          const offset = ((index - current + total + half) % total) - half;
          const near = Math.abs(offset) <= 1;
          const name = projectName(project.title);
          return (
            <article
              className={`showcase__item${offset === 0 ? " active" : near ? " near" : ""}`}
              style={{ "--offset": offset } as CSSProperties}
              inert={offset !== 0}
              aria-hidden={offset !== 0}
              key={project.id}
            >
              <div className="showcase__cover">
                {near ? (
                  <picture>
                    <source media="(max-width: 600px)" srcSet={coverFor(project, "movil")} width={745} height={640} />
                    <img src={coverFor(project, locale)} alt={`${t("Portada de")} ${name}`} width={1280} height={720} loading="lazy" decoding="async" draggable={false} />
                  </picture>
                ) : null}
              </div>
              <div className="showcase__info">
                <span className="showcase__category">{t(project.category).replace(" · ", ", ")}</span>
                <h3>{t(project.title)}</h3>
                <p>{t(project.shortDescription)}</p>
                {project.stack.length ? <ul className="tool-list" aria-label={t("Tecnologías verificadas")}>{project.stack.map((tool) => <li key={tool}>{tool}</li>)}</ul> : null}
                <div className="showcase__actions">
                  <button className="button button--gold" type="button" onClick={() => onOpen(project)}>{t("Ver caso de estudio")} <ArrowRight size={16} /></button>
                  {project.demoUrl ? <a className="button button--ghost" href={project.demoUrl} target="_blank" rel="noreferrer">{t("Ver sitio en vivo")} <ExternalLink size={16} /></a> : null}
                  {project.codeUrl ? <a className="button button--ghost" href={project.codeUrl} target="_blank" rel="noreferrer">{t("Ver código")} <Code2 size={16} /></a> : null}
                </div>
              </div>
            </article>
          );
        })}
      </div>
      <div className="showcase__bar">
        <button className="round-button" type="button" onClick={() => step(-1)} aria-label={t("Proyecto anterior")}><ChevronLeft size={22} /></button>
        <div className="showcase__position">
          <div className="showcase__label">
            <span aria-live="polite">{current + 1} {t("de")} {total}: <b>{projectName(t(projects[current].title))}</b></span>
            <span className="showcase__next">{t("Sigue")}: {projectName(t(next.title))}</span>
          </div>
          <div className="showcase__ticks" role="group" aria-label={t("Elegir proyecto")}>
            {projects.map((project, index) => <button type="button" key={project.id} aria-label={projectName(t(project.title))} aria-current={index === current ? "true" : undefined} onClick={() => setCurrent(index)} />)}
          </div>
        </div>
        <button className="round-button" type="button" onClick={() => step(1)} aria-label={t("Proyecto siguiente")}><ChevronRight size={22} /></button>
      </div>
    </div>
  );
}
