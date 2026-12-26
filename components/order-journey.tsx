"use client";

import { type CSSProperties, useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import { useLocale } from "@/lib/i18n";
import { BarChart3, Check, ChefHat, CreditCard, MessageCircle } from "lucide-react";

const steps = [
  { id: "pedido", icon: MessageCircle, name: "Pedido", title: "El cliente pide como le acomoda", detail: "Desde un kiosco táctil, la carta en su teléfono o WhatsApp. El pedido entra completo, con tamaños, extras y notas." },
  { id: "caja", icon: CreditCard, name: "Caja", title: "Caja cobra sin volver a escribir", detail: "El total ya está calculado. Se elige el medio de pago y la venta queda registrada en el turno." },
  { id: "cocina", icon: ChefHat, name: "Cocina", title: "Cocina recibe la comanda al instante", detail: "El monitor ordena los pedidos por tiempo de espera y muestra qué preparar en cada estación." },
  { id: "panel", icon: BarChart3, name: "Panel", title: "El dueño ve el negocio en números", detail: "Ventas, productos más pedidos y cierre de caja se actualizan con cada pedido, sin planillas." },
];

function Screen({ id }: { id: string }) {
  const { t } = useLocale();
  if (id === "pedido") {
    return (
      <div className="journey-chat">
        <p>{t("Hola, quiero 2 hamburguesas y unas papas 🍔")}</p>
        <p>{t("Una sin cebolla, para llevar")}</p>
        <p className="reply">{t("¡Listo! Tu pedido es el")} <b>#128</b></p>
      </div>
    );
  }
  if (id === "caja") {
    return (
      <div className="journey-lines">
        <span>2× {t("Hamburguesa")}<b>$13.800</b></span>
        <span>1× {t("Papas fritas")}<b>$2.900</b></span>
        <strong>Total<b>$16.700</b></strong>
        <em><Check size={14} /> {t("Pagado con tarjeta")}</em>
      </div>
    );
  }
  if (id === "cocina") {
    return (
      <div className="journey-ticket">
        <header><b>#128</b><span>02:14</span></header>
        <span><Check size={14} /> 1× {t("Hamburguesa")}</span>
        <span><Check size={14} /> 1× {t("Hamburguesa")} <i>{t("sin cebolla")}</i></span>
        <span className="pending">1× {t("Papas fritas")}</span>
      </div>
    );
  }
  return (
    <div className="journey-stats">
      <span>{t("Ventas de hoy")}<b>$284.500</b></span>
      <div aria-hidden="true">{[38, 55, 47, 72, 64, 88, 100].map((height, index) => <i key={index} style={{ height: `${height}%` }} />)}</div>
    </div>
  );
}

// Muestro el recorrido completo de un pedido: es lo que conecta mis sistemas de venta.
export function OrderJourney({ active: visible }: { active: boolean }) {
  const { t } = useLocale();
  const reduceMotion = useReducedMotion();
  const [current, setCurrent] = useState(0);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    if (!visible || held || reduceMotion) return;
    const interval = window.setInterval(() => setCurrent((value) => (value + 1) % steps.length), 3600);
    return () => window.clearInterval(interval);
  }, [visible, held, reduceMotion]);

  return (
    <div className="journey" onPointerEnter={(event) => { if (event.pointerType === "mouse") setHeld(true); }} onPointerLeave={(event) => { if (event.pointerType === "mouse") setHeld(false); }}>
      <div className="journey__stage" aria-hidden="true">
        <div className="journey__floor" />
        {steps.map((step, index) => {
          const offset = index - current;
          const style = { "--offset": offset, "--depth": Math.abs(offset), zIndex: 10 - Math.abs(offset) } as CSSProperties;
          return (
            <div className={`journey-panel${offset === 0 ? " active" : ""}`} style={style} key={step.id} onClick={() => { setCurrent(index); setHeld(true); }}>
              <div className="journey-panel__bar"><step.icon size={15} /><span>{t(step.name)}</span><i /></div>
              <Screen id={step.id} />
            </div>
          );
        })}
      </div>
      <div className="journey__steps">
        {steps.map((step, index) => (
          <button type="button" key={step.id} className={index === current ? "active" : index < current ? "complete" : ""} aria-pressed={index === current} onClick={() => { setCurrent(index); setHeld(true); }}>
            <i><step.icon size={18} /></i><b>{t(step.name)}</b>
          </button>
        ))}
      </div>
      <div className="journey__copy">
        <h3>{t(steps[current].title)}</h3>
        <p>{t(steps[current].detail)}</p>
        <small>{t("Pantallas ilustrativas con datos de ejemplo.")}</small>
      </div>
    </div>
  );
}
