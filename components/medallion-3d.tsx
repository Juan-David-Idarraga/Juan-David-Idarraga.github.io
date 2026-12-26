"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { useLocale } from "@/lib/i18n";
import type { MedallionHandle } from "@/lib/medallion-scene";

type Medallion3DProps = {
  active: boolean;
  reduceMotion: boolean;
  fallback: ReactNode;
};

// Muestro primero el logo en imagen y lo reemplazo por el medallón 3D cuando está listo.
// Si el navegador no tiene WebGL o el equipo es muy lento, la imagen se queda.
export function Medallion3D({ active, reduceMotion, fallback }: Medallion3DProps) {
  const { t } = useLocale();
  const stageRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<MedallionHandle | null>(null);
  const activeRef = useRef(active);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    let cancelled = false;
    const load = async () => {
      try {
        const { mountMedallion } = await import("@/lib/medallion-scene");
        if (cancelled) return;
        handleRef.current = mountMedallion(stage, {
          reduceMotion,
          onReady: () => setReady(true),
          onFail: () => setReady(false),
        });
        handleRef.current.setActive(activeRef.current);
      } catch {
        // Sin WebGL conservo la imagen.
        stage.replaceChildren();
        if (!cancelled) setReady(false);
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

  return (
    <div className={`medallion${ready ? " medallion--ready" : ""}`} role="img" aria-label={t("Medallón 3D con el logo de Juan David Idarraga")}>
      <div className="medallion__fallback">{fallback}</div>
      <div className="medallion__stage" ref={stageRef} />
    </div>
  );
}
