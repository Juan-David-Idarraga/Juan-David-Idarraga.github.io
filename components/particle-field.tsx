"use client";

import { useEffect, useRef } from "react";
import type { FigureName } from "@/lib/particle-figures";
import type { ParticleHandle } from "@/lib/particle-scene";

// Reserva en la página el espacio donde las partículas arman una figura.
export function FigureSlot({ name, label }: { name: FigureName; label?: string }) {
  return <div className="figure-slot" data-figure={name} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} />;
}

export function ParticleField({ active, reduceMotion }: { active: boolean; reduceMotion: boolean }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<ParticleHandle | null>(null);
  const activeRef = useRef(active);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let cancelled = false;
    const load = async () => {
      try {
        const { mountParticles } = await import("@/lib/particle-scene");
        if (cancelled) return;
        handleRef.current = mountParticles(host, { still: reduceMotion });
        handleRef.current.setActive(activeRef.current);
      } catch {
        // Sin WebGL dibujo cada figura una sola vez, quieta.
        host.replaceChildren();
        const { drawStaticFigure } = await import("@/lib/particle-figures");
        if (cancelled) return;
        document.querySelectorAll<HTMLElement>("[data-figure]").forEach((slot) => drawStaticFigure(slot, slot.dataset.figure as FigureName));
      }
    };
    // Dejo que el texto aparezca antes de descargar la parte 3D.
    const timer = window.setTimeout(load, 250);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      handleRef.current?.dispose();
      handleRef.current = null;
    };
  }, [reduceMotion]);

  useEffect(() => {
    activeRef.current = active;
    handleRef.current?.setActive(active);
  }, [active]);

  return <div className="particle-field" ref={hostRef} aria-hidden="true" />;
}
