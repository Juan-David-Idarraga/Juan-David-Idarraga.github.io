"use client";

import { type FormEvent, useState } from "react";
import { Check, Copy, ExternalLink, MessageCircle, Send } from "lucide-react";
import { contactInfo, professionalLinks } from "@/data/portfolio";
import { whatsappUrl } from "@/lib/constants";
import { useLocale } from "@/lib/i18n";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";

const contactTypes = ["Sistema POS", "Plataforma web", "Aplicación móvil", "Dashboard o datos", "Automatización", "Otro proyecto"];
const budgets = ["Menos de $1.000 USD", "$1.000 – $3.000 USD", "$3.000 – $7.000 USD", "Más de $7.000 USD"];

function ContactForm() {
  const { t } = useLocale();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    // Valido en el navegador y preparo un correo; no almaceno datos del visitante.
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const read = (field: string) => String(data.get(field) ?? "").trim();
    const name = read("name");
    const email = read("email");
    const projectType = read("projectType");
    const message = read("message");
    const nextErrors: Record<string, string> = {};
    if (name.length < 2) nextErrors.name = t("Escribe tu nombre.");
    if (!/^\S+@\S+\.\S+$/.test(email)) nextErrors.email = t("Ingresa un correo válido.");
    if (!projectType) nextErrors.projectType = t("Selecciona un tipo de proyecto.");
    if (message.length < 15) nextErrors.message = t("Cuéntame un poco más (mínimo 15 caracteres).");
    setErrors(nextErrors);
    const [firstError] = Object.keys(nextErrors);
    if (firstError) {
      setStatus("error");
      form.querySelector<HTMLElement>(`[name="${firstError}"]`)?.focus();
      return;
    }
    setStatus("loading");
    const company = read("company");
    const budget = read("budget");
    const subject = encodeURIComponent(`${t("Consulta de proyecto")}: ${projectType}`);
    const body = encodeURIComponent([
      `${t("Hola Juan David, soy")} ${name}.`,
      company ? `${t("Empresa")}: ${company}` : "",
      `${t("Correo")}: ${email}`,
      `${t("Tipo de proyecto")}: ${projectType}`,
      budget ? `${t("Presupuesto aproximado")}: ${budget}` : "",
      "",
      message,
    ].filter(Boolean).join("\n"));
    window.setTimeout(() => {
      setStatus("success");
      window.location.href = `mailto:${contactInfo.email}?subject=${subject}&body=${body}`;
    }, 450);
  };

  const invalid = (field: string) => ({ "aria-invalid": Boolean(errors[field]), "aria-describedby": errors[field] ? `error-${field}` : undefined });
  const error = (field: string) => (errors[field] ? <small id={`error-${field}`}>{errors[field]}</small> : null);

  return (
    <form className="contact-form" onSubmit={handleSubmit} noValidate>
      <fieldset aria-describedby={errors.projectType ? "error-projectType" : undefined}>
        <legend>{t("Tipo de proyecto")} *</legend>
        <div className="contact-form__types">{contactTypes.map((type) => <label key={type}><input type="radio" name="projectType" value={t(type)} /><span>{t(type)}</span></label>)}</div>
        {error("projectType")}
      </fieldset>
      <label>{t("Nombre")} *<input name="name" autoComplete="name" {...invalid("name")} />{error("name")}</label>
      <label>{t("Correo")} *<input name="email" type="email" autoComplete="email" {...invalid("email")} />{error("email")}</label>
      <label>{t("Empresa")}<input name="company" autoComplete="organization" /></label>
      <label>{t("Presupuesto aproximado")}<select name="budget" defaultValue=""><option value="">{t("Prefiero conversarlo")}</option>{budgets.map((budget) => <option key={budget}>{t(budget)}</option>)}</select></label>
      <label className="wide">{t("Mensaje")} *<textarea name="message" rows={5} placeholder={t("Describe el problema que necesitas resolver…")} {...invalid("message")} />{error("message")}</label>
      <div className="contact-form__submit wide">
        <button className="button button--gold" type="submit" disabled={status === "loading"}>{status === "loading" ? t("Preparando…") : t("Preparar correo")}<Send size={16} /></button>
        <p aria-live="polite">{status === "success" ? t("Correo preparado en tu aplicación. Revísalo antes de enviarlo.") : status === "error" ? t("Revisa los campos marcados.") : t("El formulario prepara un correo; no almacena ni envía datos automáticamente.")}</p>
      </div>
    </form>
  );
}

export function ContactSection() {
  const { t } = useLocale();
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contactInfo.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Si el navegador bloquea el portapapeles, abro el correo como alternativa segura.
      window.location.href = `mailto:${contactInfo.email}`;
    }
  };

  return (
    <section className="section section--contact" id="contacto">
      <div className="section-shell">
        <Reveal><SectionHeading eyebrow={t("07 · Contacto")} figure="sobre" title={t("Hablemos de tu proyecto")} description={t("Si tienes un proyecto en mente o buscas un desarrollador comprometido, analítico y resolutivo, conversemos.")} /></Reveal>
        <div className="contact">
          <div className="contact__direct">
            <a className="contact__email" href={`mailto:${contactInfo.email}`}>{contactInfo.email}</a>
            <div className="contact__quick">
              <a className="button button--whatsapp" href={whatsappUrl(t(contactInfo.whatsappMessage))} target="_blank" rel="noreferrer"><MessageCircle size={17} /> WhatsApp</a>
              <button className="button button--ghost" type="button" onClick={copyEmail}>{copied ? <Check size={17} /> : <Copy size={17} />}{copied ? t("Copiado") : t("Copiar correo")}</button>
            </div>
            <dl>
              <div><dt>{t("Teléfono")}</dt><dd><a href={`tel:${contactInfo.phone.replace(/\s/g, "")}`}>{contactInfo.phone}</a></dd></div>
              <div><dt>{t("Ubicación")}</dt><dd>{contactInfo.location}</dd></div>
              {professionalLinks.map((link) => <div key={link.label}><dt>{link.label}</dt><dd><a href={link.href} target="_blank" rel="noreferrer">{link.handle} <ExternalLink size={15} aria-hidden="true" /></a></dd></div>)}
              <div><dt>Instagram</dt><dd><a href={contactInfo.instagramUrl} target="_blank" rel="noreferrer">@emocionalj <ExternalLink size={15} aria-hidden="true" /></a></dd></div>
            </dl>
          </div>
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
