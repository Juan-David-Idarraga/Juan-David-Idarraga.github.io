"use client";

import { type KeyboardEvent as ReactKeyboardEvent, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Code2, ExternalLink, LockKeyhole, Maximize2 } from "lucide-react";
import { ModalShell } from "@/components/ui/modal-shell";
import { useLocale } from "@/lib/i18n";
import { coverFor, groupStack, projectName } from "@/lib/projects";
import type { Project } from "@/types/portfolio";

function Gallery({ project }: { project: Project }) {
  const { t } = useLocale();
  const captures = [...project.captures].sort((first, second) => first.order - second.order);
  const [index, setIndex] = useState(0);
  const stripRef = useRef<HTMLDivElement>(null);
  const touchStart = useRef<number | null>(null);
  const total = captures.length;
  const capture = captures[index];
  const step = (direction: number) => setIndex((value) => (value + direction + total) % total);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const direction = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
      if (!direction || (event.target as HTMLElement).closest?.('[role="tablist"]')) return;
      event.preventDefault();
      setIndex((value) => (value + direction + total) % total);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [total]);

  useEffect(() => {
    const strip = stripRef.current;
    const thumb = strip?.children[index] as HTMLElement | undefined;
    if (strip && thumb) strip.scrollTo({ left: thumb.offsetLeft - (strip.clientWidth - thumb.clientWidth) / 2 });
  }, [index]);

  return (
    <div className="case-gallery">
      <div
        className={`case-gallery__stage case-gallery__stage--${capture.format}${capture.phoneSources ? " case-gallery__stage--split" : ""}`}
        onTouchStart={(event) => { touchStart.current = event.touches[0].clientX; }}
        onTouchEnd={(event) => {
          if (touchStart.current === null || (event.target as HTMLElement).closest(".case-gallery__phones--many")) return;
          const distance = event.changedTouches[0].clientX - touchStart.current;
          touchStart.current = null;
          if (Math.abs(distance) > 48) step(distance < 0 ? 1 : -1);
        }}
      >
        <picture className="case-gallery__image" key={capture.src}><img src={capture.src} alt={t(capture.alt)} decoding="async" /></picture>
        {/* En teléfonos muestro cada pantalla por separado para que se pueda leer. */}
        {capture.phoneSources ? (
          <div className={`case-gallery__phones${capture.phoneSources.length > 1 ? " case-gallery__phones--many" : ""}`} key={`${capture.src}-phone`}>
            {capture.phoneSources.map((source, part) => <picture key={source}><img src={source} alt={part ? "" : t(capture.alt)} loading="lazy" decoding="async" /></picture>)}
          </div>
        ) : null}
      </div>
      <div className="case-gallery__caption">
        <div aria-live="polite">
          <h3>{t(capture.title)}</h3>
          <p>{t(capture.description)}</p>
        </div>
        <div className="case-gallery__controls">
          <button className="round-button" type="button" onClick={() => step(-1)} aria-label={t("Captura anterior")}><ChevronLeft size={22} /></button>
          <span>{index + 1} {t("de")} {total}</span>
          <button className="round-button" type="button" onClick={() => step(1)} aria-label={t("Captura siguiente")}><ChevronRight size={22} /></button>
        </div>
        <a className="case-gallery__full" href={capture.src} target="_blank" rel="noreferrer"><Maximize2 size={16} /> {t("Ver en tamaño completo")}</a>
      </div>
      <div className="case-gallery__thumbs" ref={stripRef} role="group" aria-label={t("Seleccionar captura")}>
        {captures.map((item, position) => (
          <button type="button" key={item.src} aria-label={t(item.title)} aria-current={position === index ? "true" : undefined} onClick={() => setIndex(position)}>
            <picture><img src={item.src} alt="" loading="lazy" decoding="async" /></picture>
          </button>
        ))}
      </div>
    </div>
  );
}

const tabs = [
  { id: "resumen", label: "Resumen" },
  { id: "problema", label: "Problema y solución" },
  { id: "funciones", label: "Funcionalidades" },
  { id: "tecnologias", label: "Tecnologías" },
  { id: "galeria", label: "Galería" },
] as const;

type TabId = (typeof tabs)[number]["id"];

export function CaseStudy({ project, onClose }: { project: Project; onClose: () => void }) {
  const { t, locale } = useLocale();
  const [active, setActive] = useState<TabId>("resumen");
  const listRef = useRef<HTMLDivElement>(null);
  const available = tabs.filter((tab) => tab.id !== "tecnologias" || project.stack.length);

  const select = (id: TabId) => {
    setActive(id);
    const tab = listRef.current?.querySelector<HTMLElement>(`[data-tab="${id}"]`);
    tab?.focus();
    tab?.scrollIntoView({ block: "nearest", inline: "center" });
  };

  const handleKeys = (event: ReactKeyboardEvent) => {
    const position = available.findIndex((tab) => tab.id === active);
    const target = { ArrowRight: position + 1, ArrowLeft: position - 1, Home: 0, End: available.length - 1 }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    select(available[(target + available.length) % available.length].id);
  };

  return (
    <ModalShell onClose={onClose} labelId="case-title" variant="case">
      <header className="case-header">
        <h2 id="case-title">{t(project.title)}</h2>
        <span className="case-status">{t(project.status)}</span>
      </header>
      <div className="case-tabs" role="tablist" aria-label={t("Secciones del caso de estudio")} ref={listRef} onKeyDown={handleKeys}>
        {available.map((tab) => (
          <button type="button" role="tab" key={tab.id} data-tab={tab.id} id={`case-tab-${tab.id}`} aria-selected={active === tab.id} aria-controls="case-panel" tabIndex={active === tab.id ? 0 : -1} onClick={() => select(tab.id)}>{t(tab.label)}</button>
        ))}
      </div>
      <div className="case-body" role="tabpanel" id="case-panel" aria-labelledby={`case-tab-${active}`} key={active}>
        {active === "resumen" ? (
          <div className="case-summary">
            <div>
              <p className="case-lead">{t(project.lead)}</p>
              <ul className="case-list">{project.highlights.map((item) => <li key={item}>{t(item)}</li>)}</ul>
              <div className="case-actions">
                <button className="button button--gold" type="button" onClick={() => select("galeria")}>{t("Ver la galería")}</button>
                {project.demoUrl ? <a className="button button--ghost" href={project.demoUrl} target="_blank" rel="noreferrer">{t("Ver sitio en vivo")} <ExternalLink size={16} /></a> : null}
                {project.codeUrl ? <a className="button button--ghost" href={project.codeUrl} target="_blank" rel="noreferrer">{t("Ver código")} <Code2 size={16} /></a> : <span className="case-private"><LockKeyhole size={16} /> {t("Código privado")}</span>}
              </div>
            </div>
            <picture>
              <source media="(max-width: 600px)" srcSet={coverFor(project, "movil")} width={745} height={640} />
              <img src={coverFor(project, locale)} alt={`${t("Portada de")} ${projectName(project.title)}`} width={1280} height={720} />
            </picture>
          </div>
        ) : null}
        {active === "problema" ? (
          <div className="case-story">
            <section><h3>{t("El problema")}</h3><p>{t(project.problem)}</p></section>
            <section><h3>{t("La solución")}</h3><p>{t(project.solution)}</p></section>
            <section className="case-decision"><h3>{t("La decisión clave")}</h3><p>{t(project.focus)}</p></section>
          </div>
        ) : null}
        {active === "funciones" ? <ul className="case-list case-list--columns">{project.features.map((feature) => <li key={feature}>{t(feature)}</li>)}</ul> : null}
        {active === "tecnologias" ? (
          <div className="case-stack">
            {groupStack(project.stack).map((group) => <section key={group.name}><h3>{t(group.name)}</h3><ul className="tool-list">{group.tools.map((tool) => <li key={tool}>{tool}</li>)}</ul></section>)}
          </div>
        ) : null}
        {active === "galeria" ? <Gallery project={project} /> : null}
      </div>
    </ModalShell>
  );
}
