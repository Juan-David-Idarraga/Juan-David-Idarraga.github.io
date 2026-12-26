"use client";

import { useEffect, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from "motion/react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BarChart3,
  Bot,
  BriefcaseBusiness,
  ChevronRight,
  CircleDot,
  Download,
  ExternalLink,
  FileText,
  Layers3,
  Mail,
  Menu,
  MessageCircle,
  MonitorSmartphone,
  Terminal,
  X,
} from "lucide-react";
import {
  contactInfo,
  navigation,
  personalInfo,
  professionalLinks,
  projects,
} from "@/data/portfolio";
import { CV_PATH, CV_WORD_PATH, whatsappUrl } from "@/lib/constants";
import { LocaleContext, useLocale, type Locale } from "@/lib/i18n";
import type { Project } from "@/types/portfolio";
import { useActiveSection } from "@/hooks/use-active-section";
import { CaseStudy } from "@/components/case-study";
import { OrderJourney } from "@/components/order-journey";
import { FigureSlot, ParticleField } from "@/components/particle-field";
import { ProjectCarousel } from "@/components/project-carousel";
import { AboutSection } from "@/components/sections/about";
import { ContactSection } from "@/components/sections/contact";
import { MethodSection } from "@/components/sections/method";
import { ServicesSection } from "@/components/sections/services";
import { TechnologiesSection } from "@/components/sections/technologies";
import { ModalShell } from "@/components/ui/modal-shell";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";

const sectionIds = navigation.map((item) => item.href.slice(1));

function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <span className={`brand-mark${compact ? " brand-mark--compact" : ""}`} aria-label="Juan David Idarraga">
      <span className="brand-mark__fallback" aria-hidden="true">JD</span>
      <span
        className="brand-mark__asset"
        style={{ backgroundImage: `url(${personalInfo.logoPath})` }}
        aria-hidden="true"
      />
      <span className="brand-mark__orbit" aria-hidden="true" />
    </span>
  );
}

// La cinta repite solo tecnologías que uso en los proyectos publicados.
const stackRibbon = Array.from(new Set(projects.flatMap((project) => project.stack)));

function CvModal({ onClose }: { onClose: () => void }) {
  const { t } = useLocale();
  const [available, setAvailable] = useState<boolean | null>(null);
  useEffect(() => {
    let active = true;
    fetch(CV_PATH, { method: "HEAD" })
      .then((response) => { if (active) setAvailable(response.ok); })
      .catch(() => { if (active) setAvailable(false); });
    return () => { active = false; };
  }, []);

  return (
    <ModalShell onClose={onClose} labelId="cv-modal-title" variant="wide">
      <div className="cv-modal">
        <div className="cv-modal__header">
          <BrandMark compact />
          <div>
            <span>{t("Currículum profesional")}</span>
            <h2 id="cv-modal-title">Juan David Idarraga</h2>
          </div>
        </div>
        {available === null ? (
          <div className="cv-empty"><span className="loading-dot" /> {t("Verificando documento…")}</div>
        ) : available ? (
          <iframe className="cv-preview" src={CV_PATH} title={t("Currículum de Juan David Idarraga")} />
        ) : (
          <div className="cv-empty">
            <FileText size={34} />
            <h3>{t("El documento todavía no está disponible")}</h3>
            <p>{t("Puedes solicitarlo directamente por correo.")}</p>
            <a className="button button--gold" href={`mailto:${contactInfo.email}?subject=${encodeURIComponent(t("Solicitud de CV"))}`}>{t("Solicitar por correo")} <Mail size={16} /></a>
          </div>
        )}
        {available ? (
          <div className="modal-actions">
            <a className="button button--gold" href={CV_PATH} download>{t("Descargar PDF")} <Download size={16} /></a>
            <a className="button button--ghost" href={CV_WORD_PATH} download>{t("Descargar Word")} <FileText size={16} /></a>
          </div>
        ) : null}
      </div>
    </ModalShell>
  );
}

function readLanguage() {
  try {
    return window.localStorage.getItem("language");
  } catch {
    return null;
  }
}

function saveLanguage(language: Locale) {
  try {
    window.localStorage.setItem("language", language);
  } catch {
    // Sin almacenamiento el cambio funciona igual, solo no se recuerda.
  }
}

function useDocumentVisibility() {
  const [visible, setVisible] = useState(
    () => typeof document === "undefined" || document.visibilityState === "visible",
  );

  useEffect(() => {
    const update = () => setVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  return visible;
}

function useSectionVisibility(id: string) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const section = document.getElementById(id);
    if (!section) return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { rootMargin: "20% 0px 20%", threshold: 0.01 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, [id]);

  return visible;
}

export function PortfolioSite({ locale = "es" }: { locale?: Locale }) {
  return (
    <LocaleContext.Provider value={locale}>
      <PortfolioContent />
    </LocaleContext.Provider>
  );
}

function PortfolioContent() {
  const { t, locale } = useLocale();

  // Recuerdo el idioma elegido: quien eligió inglés vuelve a verlo al entrar por la raíz.
  useEffect(() => {
    if (locale === "es" && readLanguage() === "en") window.location.replace(`/en/${window.location.hash}`);
  }, [locale]);
  // Mantengo aquí el estado de las experiencias que se coordinan entre secciones.
  const reduceMotion = useReducedMotion();
  const pageVisible = useDocumentVisibility();
  const heroInView = useSectionVisibility("inicio");
  const journeyInView = useSectionVisibility("recorrido");
  const activeSection = useActiveSection(sectionIds);
  const [menuOpen, setMenuOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [cvOpen, setCvOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [professionIndex, setProfessionIndex] = useState(0);
  const [showTop, setShowTop] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24, restDelta: 0.001 });

  useEffect(() => {
    // Detengo los temporizadores cuando la pestaña o su sección no están visibles.
    if (!pageVisible || !heroInView) return;
    const interval = window.setInterval(() => setProfessionIndex((value) => (value + 1) % personalInfo.professions.length), 3200);
    return () => window.clearInterval(interval);
  }, [heroInView, pageVisible]);

  useEffect(() => {
    const update = () => {
      setShowTop(window.scrollY > 700);
      setScrolled(window.scrollY > 24);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") setMenuOpen(false); };
    window.addEventListener("keydown", close);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", close);
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!assistantOpen) return;
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") setAssistantOpen(false); };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [assistantOpen]);

  return (
    <>
      <ParticleField active={pageVisible && !selectedProject && !cvOpen} reduceMotion={Boolean(reduceMotion)} />
      <motion.div className="scroll-progress" style={{ scaleX: progress }} />
      <header className={`site-header${scrolled ? " site-header--scrolled" : ""}`}>
        <a className="brand-link" href="#inicio" aria-label={t("Ir al inicio")}><BrandMark compact /><span><b>Juan David</b><small>{t("Software & datos")}</small></span></a>
        <nav className="desktop-nav" aria-label={t("Navegación principal")}>
          {navigation.map((item) => <a key={item.href} href={item.href} className={activeSection === item.href.slice(1) ? "active" : ""}>{t(item.label)}</a>)}
        </nav>
        <div className="header-actions">
          <a className="language-toggle" href={locale === "es" ? "/en/" : "/"} hrefLang={locale === "es" ? "en" : "es"} lang={locale === "es" ? "en" : "es"} aria-label={locale === "es" ? "View in English" : "Ver en español"} onClick={() => saveLanguage(locale === "es" ? "en" : "es")}>{locale === "es" ? "EN" : "ES"}</a>
          <a className="button button--header" href="#contacto">{t("Contáctame")} <ArrowRight size={15} /></a>
          <button className="menu-toggle" type="button" aria-label={t("Abrir menú")} aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}><Menu /></button>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen ? (
          <motion.div className="mobile-menu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="mobile-menu__panel" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", stiffness: 260, damping: 28 }}>
              <div className="mobile-menu__top"><BrandMark compact /><button type="button" onClick={() => setMenuOpen(false)} aria-label={t("Cerrar menú")}><X /></button></div>
              <nav aria-label={t("Navegación móvil")}>{navigation.map((item, index) => <motion.a key={item.href} href={item.href} onClick={() => setMenuOpen(false)} initial={{ opacity: 0, x: 22 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.05 }}><span>0{index + 1}</span>{t(item.label)}<ChevronRight /></motion.a>)}</nav>
              <a className="button button--gold" href="#contacto" onClick={() => setMenuOpen(false)}>{t("Hablemos")} <ArrowRight size={16} /></a>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <main>
        <section className="hero" id="inicio">
          <div className="hero__content">
            <div className="hero__copy">
              <motion.span className="hero-eyebrow" initial={reduceMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>{t(personalInfo.eyebrow)}<span /></motion.span>
              <motion.h1 initial={reduceMotion ? false : { opacity: 0, y: 34 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, delay: 0.2 }}>
                <span className="hero-name">Juan David</span>
                <span className="metallic-text">Idarraga</span>
                <span className="metallic-text hero-surname-last">Bolaños</span>
              </motion.h1>
              <div className="profession-line" aria-live="polite"><span>{t("Especialidad")}</span><AnimatePresence mode="wait"><motion.strong key={professionIndex} initial={reduceMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={reduceMotion ? undefined : { opacity: 0, y: -12 }} transition={{ duration: 0.35 }}>{t(personalInfo.professions[professionIndex])}</motion.strong></AnimatePresence></div>
              <motion.p className="hero-summary" initial={reduceMotion ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65, delay: 0.42 }}>{t(personalInfo.summary)}</motion.p>
              <motion.div className="hero-actions" initial={reduceMotion ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.55 }}>
                <a className="button button--gold" href="#proyectos">{t("Ver proyectos")} <ArrowDown size={16} /></a>
                <a className="button button--ghost" href="#contacto">{t("Contáctame")}</a>
                <button className="button button--text" type="button" onClick={() => setCvOpen(true)}>{t("Ver CV")} <FileText size={16} /></button>
              </motion.div>
              <motion.div className="hero-proof" initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.75 }}>
                <span><Terminal size={16} /> {t("Tecnología")}</span><i /><span><BriefcaseBusiness size={16} /> {t("Operación")}</span><i /><span><BarChart3 size={16} /> {t("Datos")}</span>
              </motion.div>
            </div>
            <div className="hero__visual"><FigureSlot name="logo" label={t("Logo de Juan David Idarraga formado por partículas")} /></div>
          </div>
          <a className="scroll-cue" href="#sobre-mi"><span>{t("Explorar")}</span><i><ArrowDown size={15} /></i></a>
        </section>

        <div className="stack-ribbon" aria-hidden="true">
          <div>{[0, 1].map((copy) => <span key={copy}>{stackRibbon.map((item) => <b key={item}>{item}</b>)}</span>)}</div>
        </div>

        <AboutSection onOpenCv={() => setCvOpen(true)} />

        <section className="section section--projects" id="proyectos">
          <div className="section-shell">
            <Reveal><SectionHeading eyebrow={t("02 · Trabajo seleccionado")} figure="equipo" title={t("Proyectos destacados")} description={t("Soluciones pensadas desde el problema operativo hasta la experiencia final.")} /></Reveal>
            <ProjectCarousel projects={projects.filter((project) => project.featured)} enabled={!selectedProject && !cvOpen && !menuOpen} onOpen={setSelectedProject} />
            <Reveal className="project-note"><CircleDot size={17} /><p>{t("Cada caso de estudio incluye capturas reales, ordenadas según el recorrido operativo de su sistema.")}</p></Reveal>
          </div>
        </section>

        <section className="section section--journey" id="recorrido">
          <div className="section-shell">
            <Reveal><SectionHeading eyebrow={t("03 · En acción")} figure="chat" title={t("Un pedido, de principio a fin")} description={t("Así se conectan los sistemas de venta que construyo: cada pantalla recibe lo que necesita, sin repetir datos.")} /></Reveal>
            <OrderJourney active={journeyInView && pageVisible} />
          </div>
        </section>

        <TechnologiesSection onOpenProject={setSelectedProject} />
        <ServicesSection />
        <MethodSection />
        <ContactSection />
      </main>

      <footer className="site-footer">
        <div className="footer-brand"><BrandMark compact /><div><b>Juan David Idarraga Bolaños</b><span>{t("Tecnología aplicada a problemas reales.")}</span></div></div>
        <nav aria-label={t("Navegación del pie")}>{navigation.slice(0, 5).map((item) => <a key={item.href} href={item.href}>{t(item.label)}</a>)}</nav>
        <div className="footer-meta"><span>© {new Date().getFullYear()} Juan David Idarraga</span><span className="footer-social">{professionalLinks.map((link) => <a key={link.label} href={link.href} target="_blank" rel="noreferrer">{link.label}</a>)}</span><a href={`mailto:${contactInfo.email}`}>{contactInfo.email}</a></div>
      </footer>

      <AnimatePresence>
        {assistantOpen ? <motion.div className="assistant-panel" role="dialog" aria-label={t("Accesos rápidos")} initial={{ opacity: 0, y: 16, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.96 }}><div className="assistant-panel__head"><span><Bot size={18} /></span><div><b>{t("Accesos rápidos")}</b><small>{t("¿Qué quieres revisar?")}</small></div><button type="button" onClick={() => setAssistantOpen(false)} aria-label={t("Cerrar accesos rápidos")}><X size={18} /></button></div><div className="assistant-links"><a href="#proyectos" onClick={() => setAssistantOpen(false)}><MonitorSmartphone size={18} /><span>{t("Ver proyectos")}<small>{t("Casos y soluciones")}</small></span><ArrowRight size={15} /></a><a href="#servicios" onClick={() => setAssistantOpen(false)}><Layers3 size={18} /><span>{t("Consultar servicios")}<small>{t("Qué puedo desarrollar")}</small></span><ArrowRight size={15} /></a><a href={whatsappUrl(t(contactInfo.whatsappMessage))} target="_blank" rel="noreferrer"><MessageCircle size={18} /><span>{t("Enviar WhatsApp")}<small>{t("Conversación directa")}</small></span><ExternalLink size={15} /></a><a href={`mailto:${contactInfo.email}`}><Mail size={18} /><span>{t("Enviar correo")}<small>{contactInfo.email}</small></span><ExternalLink size={15} /></a><button type="button" onClick={() => { setAssistantOpen(false); setCvOpen(true); }}><FileText size={18} /><span>{t("Ver CV")}<small>{t("Perfil profesional")}</small></span><ArrowRight size={15} /></button></div><p>{t("No es un chatbot: es un centro de accesos reales.")}</p></motion.div> : null}
      </AnimatePresence>
      <button className={`assistant-toggle${assistantOpen ? " active" : ""}`} type="button" onClick={() => setAssistantOpen((value) => !value)} aria-label={assistantOpen ? t("Cerrar accesos rápidos") : t("Abrir accesos rápidos")} aria-expanded={assistantOpen}><span>{assistantOpen ? <X /> : <MessageCircle />}</span><i aria-hidden="true" /></button>
      <AnimatePresence>{showTop ? <motion.button className="back-to-top" type="button" aria-label={t("Volver arriba")} onClick={() => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" })} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}><ArrowUp size={18} /></motion.button> : null}</AnimatePresence>

      <AnimatePresence>{selectedProject ? <CaseStudy project={selectedProject} onClose={() => setSelectedProject(null)} /> : null}</AnimatePresence>
      <AnimatePresence>{cvOpen ? <CvModal onClose={() => setCvOpen(false)} /> : null}</AnimatePresence>
    </>
  );
}
