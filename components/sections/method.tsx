"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll } from "motion/react";
import { principles, processSteps } from "@/data/portfolio";
import { useLocale } from "@/lib/i18n";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";

export function MethodSection() {
  const { t } = useLocale();
  const reduceMotion = useReducedMotion();
  const stepsRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: stepsRef, offset: ["start 65%", "end 65%"] });

  return (
    <section className="section section--method" id="metodologia">
      <div className="section-shell">
        <Reveal><SectionHeading eyebrow={t("06 · Valor diferencial")} title={t("Operaciones potenciadas con inteligencia")} description={t("Combino comprensión del negocio, automatización e inteligencia artificial para acortar tiempos, reducir trabajo manual y transformar datos dispersos en decisiones útiles.")} /></Reveal>
        <div className="method">
          <div className="method__idea">
            <h3>{t("IA aplicada a problemas que sí importan")}</h3>
            <p>{t("Los proyectos pueden incorporar automatización, análisis inteligente y flujos asistidos por IA. No se trata de agregar tecnología por moda, sino de utilizarla para simplificar operaciones, acelerar respuestas y liberar tiempo para decisiones de mayor valor.")}</p>
          </div>
          <div className="method__process">
            <h3>{t("Del problema a un sistema que evoluciona")}</h3>
            <ol ref={stepsRef}>
              <motion.i aria-hidden="true" style={{ scaleY: reduceMotion ? 1 : scrollYProgress }} />
              {processSteps.map((step) => <li key={step.title}><h4>{t(step.title)}</h4><p>{t(step.detail)}</p></li>)}
            </ol>
          </div>
        </div>
        <ul className="principles">{principles.map((principle) => <li key={principle.title}><h3>{t(principle.title)}</h3><p>{t(principle.detail)}</p></li>)}</ul>
      </div>
    </section>
  );
}
