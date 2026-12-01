"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react";
import {
  AnimatePresence,
  motion,
  type MotionValue,
  type PanInfo,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import Image from "next/image";
import { useTheme } from "next-themes";
import { Copy, Download, Mail, Moon, Sun } from "lucide-react";
import { dict, type Lang } from "@/lib/i18n";
import Dock from "@/components/Dock";
import Toast, { type ToastData } from "@/components/Toast";

type Dict = (typeof dict)[Lang];

// Umami (analítica, cargada en layout.tsx): cuenta clics y secciones vistas
declare global {
  interface Window {
    umami?: { track: (event: string, data?: Record<string, string>) => void };
  }
}

// Secciones del menú del encabezado (id de la <section>, clave del texto en dict.dock)
const NAV_ITEMS = [
  { id: "experiencia", key: "experience" },
  { id: "habilidades", key: "skills" },
  { id: "certificaciones", key: "certifications" },
  { id: "proyectos", key: "projects" },
  { id: "contacto", key: "contact" },
] as const;

/* ───────────── Datos de certificados ───────────── */
type CertCat = "industria" | "Mentoria" | "finanzas";
type CertTab = "destacadas" | CertCat;
// code: código de validación impreso en el diploma (cursos SYS Desarrollo Profesional)
type Cert = { title: string; file: string; cat: CertCat; code?: string };

const certificados: Cert[] = [
  // Industria
  { title: "Liderazgo Estoico", file: "/certificados/liderazgo-estoico.jpg", cat: "industria" },
  { title: "LUMI", file: "/certificados/lumi.jpg", cat: "industria" },
  { title: "White Belt", file: "/certificados/white-belt.jpg", cat: "industria" },
  { title: "Yellow Belt", file: "/certificados/yellow-belt.jpg", cat: "industria" },
  { title: "Gestión de Proyectos y Fundamentos de Metodología Agile", file: "/certificados/agile.jpg", cat: "industria" },
  { title: "Power BI", file: "/certificados/powerbi.jpg", cat: "industria" },
  { title: "ISO 9001:2015 Auditor Interno con DC-3", file: "/certificados/iso9001.jpg", cat: "industria", code: "102-544" },
  { title: "Sistema Andon", file: "/certificados/andon.jpg", cat: "industria", code: "83-113" },
  { title: "POKA YOKE", file: "/certificados/poka-yoke.jpg", cat: "industria", code: "82-143" },
  { title: "Metodología SCRUM", file: "/certificados/scrum.jpg", cat: "industria", code: "110-38" },
  { title: "7 Herramientas de Calidad", file: "/certificados/7-herramientas.jpg", cat: "industria", code: "81-441" },
  { title: "Lean Manufacturing", file: "/certificados/lean-manufacturing.jpg", cat: "industria", code: "42-363" },
  { title: "Inventarios", file: "/certificados/inventarios.jpg", cat: "industria", code: "111-356" },
  { title: "Hoshin Kanri – Planeación Estratégica", file: "/certificados/hoshin-kanri.jpg", cat: "industria", code: "91-136" },
  { title: "Solución de Problemas 8 D’s", file: "/certificados/8d.jpg", cat: "industria", code: "92-243" },
  { title: "Metodología 5’S", file: "/certificados/5s.jpg", cat: "industria", code: "73-308" },
  { title: "Historia de la Economía y Manufactura", file: "/certificados/historia-economia-manufactura.jpg", cat: "industria", code: "41-77" },
  { title: "Toyota Production System", file: "/certificados/toyota-production-system.jpg", cat: "industria", code: "48-203" },
  { title: "Los 8 Desperdicios", file: "/certificados/8-desperdicios.jpg", cat: "industria", code: "44-207" },
  { title: "Kanban", file: "/certificados/kanban.jpg", cat: "industria", code: "45-252" },
  { title: "Trabajo Estándar", file: "/certificados/trabajo-estandar.jpg", cat: "industria", code: "410-182" },
  { title: "TPM – Mantenimiento Total Productivo", file: "/certificados/tpm.jpg", cat: "industria", code: "51-491" },
  { title: "OEE", file: "/certificados/oee.jpg", cat: "industria", code: "74-186" },
  { title: "SMED", file: "/certificados/smed.jpg", cat: "industria", code: "46-291" },
  { title: "Value Stream Mapping", file: "/certificados/value-stream-mapping.jpg", cat: "industria", code: "411-263" },
  { title: "Kaizen – Mejora Continua", file: "/certificados/kaizen.jpg", cat: "industria", code: "72-314" },
  // Mentoría
  { title: "Constancia Formación Inicial de Lobomentoría", file: "/certificados/constancia-formacion-inicial-de-lobomentoria.jpg", cat: "Mentoria" },
  { title: "Tutoría y Mentoría", file: "/certificados/tutoria.jpg", cat: "Mentoria" },
  { title: "Fundamentals of Project Management", file: "/certificados/fundamentals.jpg", cat: "Mentoria" },
  { title: "Agentes de IA en la práctica", file: "/certificados/AgentesIA.jpg", cat: "Mentoria" },
  // Finanzas
  { title: "GOB Diplomado en educación financiera", file: "/certificados/gob-diplomado-en-educacion-financiera.jpg", cat: "finanzas" },
  { title: "Análisis de mercado", file: "/certificados/analisis-de-mercado.jpg", cat: "finanzas" },
  { title: "Análisis técnico, interpretando gráficas", file: "/certificados/analisis-tecnico-interpretando-graficas.jpg", cat: "finanzas" },
  { title: "Asignación de activos", file: "/certificados/asignacion-de-activos.jpg", cat: "finanzas" },
  { title: "Cómo invertir en ETFs", file: "/certificados/como-invertir-en-etfs.jpg", cat: "finanzas" },
  { title: "Construcción de portafolios parte 2", file: "/certificados/construccion-de-portafolios-parte-2.jpg", cat: "finanzas" },
  { title: "Construcción de portafolios", file: "/certificados/construccion-de-portafolios.jpg", cat: "finanzas" },
  { title: "Emprendimiento exitoso", file: "/certificados/emprendimiento-exitoso.jpg", cat: "finanzas" },
  { title: "Fondos de inversión y ETFs ESG", file: "/certificados/fondos-de-inversion-y-etfs-esg.jpg", cat: "finanzas" },
  { title: "Gestión de riesgos", file: "/certificados/gestion-de-riesgos.jpg", cat: "finanzas" },
  { title: "Indicadores y osciladores de análisis técnico", file: "/certificados/indicadores-y-osciladores-de-analisis-tecnico.jpg", cat: "finanzas" },
  { title: "Inversiones en bienes raíces, FIBRAs", file: "/certificados/inversiones-en-bienes-raices-fibras.jpg", cat: "finanzas" },
  { title: "Inversiones internacionales, SIC", file: "/certificados/inversiones-internacionales-sic.jpg", cat: "finanzas" },
  { title: "Lo que no se aprende en la escuela sobre inversiones PARTE 1", file: "/certificados/lo-que-no-se-aprende-en-la-escuela-sobre-inversiones-parte-1.jpg", cat: "finanzas" },
  { title: "Lo que no se aprende en la escuela sobre inversiones PARTE 2", file: "/certificados/lo-que-no-se-aprende-en-la-escuela-sobre-inversiones-parte-2.jpg", cat: "finanzas" },
  { title: "Mi primer crédito automotriz", file: "/certificados/mi-primer-credito-automotriz.jpg", cat: "finanzas" },
  { title: "Planeación Financiera", file: "/certificados/planeacion-financiera.jpg", cat: "finanzas" },
  { title: "PPR, piensa en tu retiro", file: "/certificados/ppr-piensa-en-tu-retiro.jpg", cat: "finanzas" },
  { title: "Reto Actinver 2024", file: "/certificados/reto-actinver-2024.jpg", cat: "finanzas" },
  { title: "Seguro de vida", file: "/certificados/seguro-de-vida.jpg", cat: "finanzas" },
  { title: "Sistema Financiero Mexicano", file: "/certificados/sistema-financiero-mexicano.jpg", cat: "finanzas" },
  { title: "Valuación de empresas", file: "/certificados/valuacion-de-empresas.jpg", cat: "finanzas" },
];

const TABS: CertTab[] = ["destacadas", "industria", "Mentoria", "finanzas"];

// Las 6 más relevantes para procesos, calidad y mejora continua (en este orden)
const DESTACADAS = [
  "/certificados/yellow-belt.jpg",
  "/certificados/iso9001.jpg",
  "/certificados/lean-manufacturing.jpg",
  "/certificados/8d.jpg",
  "/certificados/7-herramientas.jpg",
  "/certificados/powerbi.jpg",
];
const destacadas = DESTACADAS.map((f) => {
  const c = certificados.find((x) => x.file === f);
  if (!c) throw new Error(`Certificado destacado no encontrado: ${f}`);
  return c;
});

/* ───────────── Utilidades ───────────── */
const glass =
  "rounded-3xl border border-black/5 bg-white/60 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/5";
const badge =
  "rounded-full border border-black/10 bg-white/70 px-4 py-1.5 text-sm backdrop-blur-md dark:border-white/15 dark:bg-white/10";

function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 48 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay }}
    >
      {children}
    </motion.div>
  );
}

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <Reveal>
      <h2 className="mb-12 text-4xl font-semibold tracking-tight md:text-6xl">
        {children}
      </h2>
    </Reveal>
  );
}

function Thumb({ cert, codeLabel, onOpen }: { cert: Cert; codeLabel: string; onOpen: () => void }) {
  const [broken, setBroken] = useState(false);
  return (
    <button
      onClick={onOpen}
      aria-label={cert.title}
      className={`group relative aspect-[4/3] overflow-hidden ${glass} focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500`}
    >
      {!broken && (
        <Image
          src={cert.file}
          alt={cert.title}
          fill
          sizes="(min-width:1024px) 20vw, (min-width:768px) 25vw, 50vw"
          className="object-cover transition duration-500 group-hover:scale-105"
          onError={() => setBroken(true)}
        />
      )}
      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-3 text-left text-xs font-medium text-white">
        {cert.title}
        {cert.code && (
          <span className="mt-0.5 block font-normal text-white/70">
            {codeLabel}: <span className="font-mono">{cert.code}</span>
          </span>
        )}
      </span>
    </button>
  );
}

/* ───────────── Tilt 3D (Experiencia y Próximos proyectos) ───────────── */
// Inclina la tarjeta hacia el cursor (máx. `max` grados) con un reflejo de luz que lo sigue.
// El padre debe tener perspectiva, p. ej. [perspective:1000px].
function useTilt(max: number) {
  const reduce = useReducedMotion();
  const px = useMotionValue(0); // posición del cursor de -0.5 a 0.5
  const py = useMotionValue(0);
  const spring = { stiffness: 220, damping: 20, mass: 0.6 };
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [max, -max]), spring);
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-max, max]), spring);
  const glareX = useTransform(px, [-0.5, 0.5], ["0%", "100%"]);
  const glareY = useTransform(py, [-0.5, 0.5], ["0%", "100%"]);
  const glare = useMotionTemplate`radial-gradient(circle at ${glareX} ${glareY}, rgba(255,255,255,0.28), transparent 55%)`;

  const onMouseMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width - 0.5);
    py.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onMouseLeave = () => {
    px.set(0);
    py.set(0);
  };

  return {
    glare,
    bind: {
      onMouseMove,
      onMouseLeave,
      style: { rotateX, rotateY, transformStyle: "preserve-3d" as const },
      whileHover: reduce ? undefined : { scale: 1.02 },
      transition: { type: "spring" as const, stiffness: 300, damping: 22 },
    },
  };
}

function TiltGlare({ glare }: { glare: MotionValue<string> }) {
  return (
    <motion.div
      aria-hidden
      style={{ background: glare }}
      className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
    />
  );
}

/* ───────────── Experiencia con imagen ───────────── */
const EXP_IMAGES = [
  "/experiencia/procesos.jpg",
  "/experiencia/automatizacion.jpg",
  "/experiencia/mantenimiento.jpg",
  "/experiencia/trading-bot.jpg",
  "/experiencia/finance-pet.jpg",
];

const EXP_VISIBLE = 2; // puntos visibles antes de "Ver más"

// Tarjeta compacta: imagen más chica, resultado destacado y solo 2 puntos a la vista
function ExpCard({
  item,
  src,
  flip,
  labels,
}: {
  item: Dict["exp"]["items"][number];
  src: string;
  flip: boolean;
  labels: Pick<Dict["exp"], "more" | "less" | "result">;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const listId = useId();
  const [broken, setBroken] = useState(false);
  const [open, setOpen] = useState(false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);
  const tilt = useTilt(5);
  const hidden = item.bullets.length - EXP_VISIBLE;
  const shown = open ? item.bullets : item.bullets.slice(0, EXP_VISIBLE);

  return (
    <div className="grid items-center gap-8 md:grid-cols-5 md:gap-14">
      <Reveal className={`[perspective:1200px] md:col-span-2 ${flip ? "md:order-2" : ""}`}>
        <motion.div
          ref={ref}
          {...tilt.bind}
          className={`group relative aspect-[4/3] overflow-hidden ${glass} bg-gradient-to-br from-neutral-300/60 to-neutral-100/20 transition-shadow duration-300 hover:shadow-2xl hover:shadow-black/10 dark:from-white/10 dark:to-transparent`}
        >
          {!broken && (
            <motion.div style={{ y }} className="absolute -inset-[10%]">
              <Image
                src={src}
                alt={item.title}
                fill
                sizes="(min-width:768px) 38vw, 100vw"
                className="object-cover"
                onError={() => setBroken(true)}
              />
            </motion.div>
          )}
          <TiltGlare glare={tilt.glare} />
        </motion.div>
      </Reveal>
      <Reveal delay={0.1} className="md:col-span-3">
        <p className="text-sm font-medium text-blue-600 dark:text-blue-400">{item.tag}</p>
        <h3 className="mt-2 text-2xl font-semibold tracking-tight md:text-4xl">{item.title}</h3>
        <p className="mt-2 text-neutral-500">{item.org}</p>
        {item.highlight && (
          <p className="mt-4 inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-2xl border border-emerald-600/25 bg-emerald-500/10 px-4 py-2 text-sm font-medium text-emerald-900 dark:border-emerald-400/30 dark:text-emerald-100">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
              {labels.result}
            </span>
            {item.highlight}
          </p>
        )}
        <p className="mt-5 max-w-xl text-base leading-relaxed text-neutral-700 md:text-lg dark:text-neutral-300">
          {item.desc}
        </p>
        <ul id={listId} className="mt-4 max-w-xl space-y-2.5 text-neutral-600 dark:text-neutral-400">
          {shown.map((b) => (
            <li key={b} className="flex gap-3">
              <span aria-hidden className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" />
              {b}
            </li>
          ))}
        </ul>
        {hidden > 0 && (
          <button
            type="button"
            aria-expanded={open}
            aria-controls={listId}
            onClick={() => setOpen((o) => !o)}
            className="mt-3 rounded-full py-1 text-sm font-medium text-blue-600 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500 dark:text-blue-400"
          >
            {open ? labels.less : `${labels.more} (+${hidden})`}
          </button>
        )}
      </Reveal>
    </div>
  );
}

/* ───────────── Habilidades ───────────── */
const SKILLS_VISIBLE = 6; // temas visibles por grupo antes de "Ver todas"

function SkillCard({
  cat,
  className,
  delay,
  labels,
}: {
  cat: Dict["skills"]["cats"][number];
  className: string;
  delay: number;
  labels: Pick<Dict["skills"], "showAll" | "showLess">;
}) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const extra = cat.items.length - SKILLS_VISIBLE;
  const shown = open ? cat.items : cat.items.slice(0, SKILLS_VISIBLE);

  return (
    <Reveal delay={delay} className={`${glass} p-7 ${className}`}>
      <h3 className="mb-5 text-xl font-semibold tracking-tight">{cat.name}</h3>
      <ul id={listId} className="flex flex-wrap gap-2">
        {shown.map((s) => (
          <motion.li
            key={s}
            whileHover={{ scale: 1.06, y: -2 }}
            transition={{ type: "spring", stiffness: 400, damping: 20 }}
            className={badge}
          >
            {s}
          </motion.li>
        ))}
      </ul>
      {extra > 0 && (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => setOpen((o) => !o)}
          className="mt-4 rounded-full py-1 text-sm font-medium text-blue-600 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500 dark:text-blue-400"
        >
          {open ? labels.showLess : `${labels.showAll} (+${extra})`}
        </button>
      )}
    </Reveal>
  );
}

/* ───────────── Palabras clave de fondo ───────────── */
// Palabras de Lean que aparecen y se desvanecen en los BORDES de la pantalla: solo el contorno,
// medio salidas del borde y una a cada lado como máximo, para decorar sin tapar títulos ni texto.
type Slot = { id: number; word: string; side: "left" | "right"; y: number };

function FloatingWords({ words }: { words: string[] }) {
  const reduce = useReducedMotion();
  const [slots, setSlots] = useState<Slot[]>([]);
  const idRef = useRef(0);

  useEffect(() => {
    if (reduce) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const add = () => {
      const id = idRef.current++;
      setSlots((s) => {
        const side: Slot["side"] = id % 2 === 0 ? "left" : "right";
        if (s.some((x) => x.side === side)) return s;
        const free = words.filter((w) => !s.some((x) => x.word === w));
        const word = free[Math.floor(Math.random() * free.length)];
        return [...s, { id, word, side, y: 12 + Math.random() * 68 }];
      });
      timers.push(setTimeout(() => setSlots((p) => p.filter((x) => x.id !== id)), 8000));
    };
    const iv = setInterval(add, 3000);
    return () => {
      clearInterval(iv);
      timers.forEach(clearTimeout);
    };
  }, [reduce, words]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <AnimatePresence>
        {slots.map((s) => (
          <motion.span
            key={s.id}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -24 }}
            transition={{ duration: 2.4, ease: "easeOut" }}
            style={{
              top: `${s.y}%`,
              WebkitTextStroke: "1px currentColor",
              WebkitTextFillColor: "transparent",
              ...(s.side === "left" ? { left: 0, translate: "-42% 0" } : { right: 0, translate: "42% 0" }),
            }}
            className="absolute whitespace-nowrap text-5xl font-semibold tracking-tight text-neutral-900/10 md:text-8xl md:text-neutral-900/15 dark:text-white/10 md:dark:text-white/[0.14]"
          >
            {s.word}
          </motion.span>
        ))}
      </AnimatePresence>
    </div>
  );
}

/* ───────────── Próximos proyectos ───────────── */
// Imágenes en public/proyectos/ — el orden coincide con blog.cases en i18n.ts
const PROJECT_IMAGES = ["/proyectos/green-belt.jpg", "/proyectos/ppap.jpg"];
const PROJECT_SPANS = ["md:col-span-2 md:row-span-2", "md:col-span-2 md:row-span-2"];

function ProjectTile({
  src,
  label,
  delay,
  className,
}: {
  src: string;
  label: string;
  delay: number;
  className: string;
}) {
  const [broken, setBroken] = useState(false);
  const tilt = useTilt(7);

  return (
    <Reveal delay={delay} className={`[perspective:1000px] ${className}`}>
      <motion.div
        {...tilt.bind}
        className={`group relative h-full overflow-hidden ${glass} transition-shadow duration-300 hover:shadow-2xl hover:shadow-black/10`}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-neutral-300/60 to-neutral-100/20 dark:from-white/10 dark:to-transparent" />
        {!broken && (
          <Image
            src={src}
            alt={label}
            fill
            sizes="(min-width:768px) 40vw, 50vw"
            className="object-cover transition duration-500 group-hover:scale-105"
            onError={() => setBroken(true)}
          />
        )}
        <TiltGlare glare={tilt.glare} />
        <p className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 text-sm font-medium text-white">
          {label}
        </p>
      </motion.div>
    </Reveal>
  );
}

/* ───────────── Fondos con parallax ───────────── */
// Los círculos difuminados se desplazan a distinta "profundidad" según la posición
// del scroll, y reaccionan un poco a su velocidad (se estiran al hacer scroll rápido).
function ParallaxBlobs() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollY, scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const velocity = useSpring(useVelocity(scrollY), { stiffness: 120, damping: 40 });
  const kick = useTransform(velocity, [-2500, 2500], [-1, 1], { clamp: true });

  // profundidad (px a lo largo de toda la sección) + inercia (px extra según la velocidad)
  const offset = (depth: number, inertia: number) =>
    reduce ? 0 : scrollYProgress.get() * depth + kick.get() * inertia;
  const y1 = useTransform(() => offset(-260, 40));
  const y2 = useTransform(() => offset(180, -60));
  const y3 = useTransform(() => offset(-140, 80));

  return (
    <div ref={ref} aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.div style={{ y: y1 }} className="absolute -left-40 top-[10%] h-[32rem] w-[32rem] rounded-full bg-blue-500/20 blur-3xl" />
      <motion.div style={{ y: y2 }} className="absolute -right-40 top-[45%] h-[36rem] w-[36rem] rounded-full bg-violet-500/20 blur-3xl" />
      <motion.div style={{ y: y3 }} className="absolute -left-20 bottom-[10%] h-[30rem] w-[30rem] rounded-full bg-cyan-400/20 blur-3xl" />
    </div>
  );
}

/* ───────────── Botón de tema claro / oscuro ───────────── */
const noopSubscribe = () => () => {};

function ThemeToggle({ labels }: { labels: Dict["nav"] }) {
  const { resolvedTheme, setTheme } = useTheme();
  // El tema solo se conoce en el cliente: antes de montar se muestra un icono neutro
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const isDark = mounted && resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? labels.themeLight : labels.themeDark}
      className="relative flex h-[34px] w-[34px] items-center justify-center overflow-hidden rounded-full border border-black/10 bg-white/60 backdrop-blur-xl transition hover:bg-white/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500 dark:border-white/15 dark:bg-white/10 dark:hover:bg-white/20"
    >
      <AnimatePresence mode="wait" initial={false}>
        {mounted && (
          <motion.span
            key={isDark ? "moon" : "sun"}
            initial={{ rotate: -90, scale: 0, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={{ rotate: 90, scale: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="flex"
          >
            {isDark ? <Moon aria-hidden className="h-4 w-4" /> : <Sun aria-hidden className="h-4 w-4" />}
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}

/* ───────────── Contacto ───────────── */
const EMAIL = "justo-alonso@hotmail.com";
const CV_URL = "/cv/CV_Aldo_Justo_Alonso.pdf";
const LINKEDIN_URL = "https://www.linkedin.com/in/aldo-jus/";

// Logo de LinkedIn (lucide ya no trae íconos de marcas)
function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
    </svg>
  );
}

const pill =
  "inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/60 font-medium backdrop-blur-xl transition hover:bg-white/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500 dark:border-white/15 dark:bg-white/10 dark:hover:bg-white/20";

function ContactFooter({ t, onCopied }: { t: Dict; onCopied: () => void }) {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      onCopied();
    } catch {
      // Sin permiso de portapapeles: abre el cliente de correo como alternativa
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  return (
    <footer id="contacto" className="relative z-10 mx-auto max-w-6xl px-6 pb-36 pt-16 md:pb-32">
      <Reveal>
        <div className={`${glass} relative overflow-hidden px-6 py-16 text-center md:px-12 md:py-24`}>
          <div
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-0 h-64 w-[40rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-500/20 blur-3xl"
          />
          <h2 className="relative text-4xl font-semibold tracking-tight md:text-6xl">{t.contact.title}</h2>
          <motion.button
            type="button"
            onClick={copy}
            data-umami-event="Copiar correo"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: "spring", stiffness: 400, damping: 22 }}
            className="group relative mt-10 inline-flex max-w-full items-center gap-3 rounded-full px-2 py-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500"
          >
            <span className="break-all bg-gradient-to-r from-blue-600 via-violet-600 to-cyan-500 bg-clip-text text-2xl font-semibold tracking-tight text-transparent sm:text-4xl md:text-5xl dark:from-blue-400 dark:via-violet-400 dark:to-cyan-300">
              {EMAIL}
            </span>
            <Copy
              aria-hidden
              className="h-5 w-5 shrink-0 text-neutral-400 transition group-hover:text-neutral-700 md:h-6 md:w-6 dark:group-hover:text-neutral-200"
            />
          </motion.button>
          <p className="relative mt-4 text-sm text-neutral-500">{t.contact.hint}</p>
          <div className="relative mt-10 flex flex-wrap items-center justify-center gap-3">
            <a
              href={CV_URL}
              download
              data-umami-event="Descargar CV"
              data-umami-event-lugar="contacto"
              className={`${pill} px-5 py-2.5 text-sm`}
            >
              <Download aria-hidden className="h-4 w-4" />
              {t.contact.cv}
            </a>
            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              data-umami-event="LinkedIn"
              data-umami-event-lugar="contacto"
              className={`${pill} px-5 py-2.5 text-sm`}
            >
              <LinkedInIcon className="h-4 w-4 text-[#0A66C2] dark:text-[#4c9be8]" />
              {t.contact.linkedin}
            </a>
          </div>
        </div>
      </Reveal>
      <p className="mt-12 text-center text-sm text-neutral-500">
        © {new Date().getFullYear()} {t.footer}
      </p>
    </footer>
  );
}

/* ───────────── Hero ───────────── */
// Tu foto: guárdala en public/foto.jpg y cambia esto a "/foto.jpg". Mientras sea null se muestran tus iniciales.
const PHOTO_SRC: string | null = null;

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function Monogram({ className }: { className: string }) {
  return (
    <span
      className={`bg-gradient-to-br from-blue-600 via-violet-600 to-cyan-500 bg-clip-text font-semibold tracking-tighter text-transparent dark:from-blue-400 dark:via-violet-400 dark:to-cyan-300 ${className}`}
    >
      AJ
    </span>
  );
}

function PortraitCard({ t }: { t: Dict }) {
  return (
    <div className="relative">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-black/5 bg-gradient-to-br from-white/80 to-white/30 shadow-sm dark:border-white/10 dark:from-white/10 dark:to-white/[0.02]">
        {PHOTO_SRC ? (
          <Image src={PHOTO_SRC} alt={t.hero.photoAlt} fill priority sizes="(min-width:768px) 30vw, 80vw" className="object-cover" />
        ) : (
          <div aria-hidden className="flex h-full items-center justify-center">
            <div className="absolute inset-0 text-black/[0.07] [background-image:radial-gradient(currentColor_1px,transparent_1px)] [background-size:22px_22px] dark:text-white/[0.08]" />
            <Monogram className="relative text-[9rem] leading-none" />
          </div>
        )}
      </div>
      {t.hero.chips.map((c, i) => (
        <div
          key={c.main}
          className={`absolute flex flex-col gap-0.5 rounded-2xl border border-black/5 bg-white/85 px-4 py-3 shadow-xl shadow-black/10 backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/85 dark:shadow-black/40 ${
            i === 0 ? "-left-10 bottom-10" : "-right-6 top-10"
          }`}
        >
          <span className="text-xs text-neutral-500 dark:text-neutral-400">{c.top}</span>
          <span className="text-sm font-semibold">{c.main}</span>
        </div>
      ))}
    </div>
  );
}

function Hero({ t }: { t: Dict }) {
  const reduce = useReducedMotion();
  // Entrada escalonada al cargar (sin animación si el sistema pide reducir movimiento)
  const enter = (i: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 24 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const, delay: 0.08 * i },
        };
  const btn =
    "inline-flex h-12 items-center gap-2.5 rounded-full px-6 text-[15px] font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500";

  return (
    <section id="inicio" className="relative flex min-h-[100svh] items-center overflow-hidden pb-12 pt-28 md:pt-24">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -left-48 -top-48 h-[44rem] w-[44rem] rounded-full bg-blue-500/20 blur-3xl" />
        <div className="absolute -right-48 top-1/4 h-[40rem] w-[40rem] rounded-full bg-violet-500/20 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-6xl px-6">
        <div className="grid items-center gap-12 md:grid-cols-[1.45fr_1fr] md:gap-16">
          <div>
            <motion.div {...enter(0)} className="flex items-center gap-4">
              <span className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-black/5 bg-white/70 md:hidden dark:border-white/10 dark:bg-white/10">
                {PHOTO_SRC ? (
                  <Image src={PHOTO_SRC} alt={t.hero.photoAlt} fill priority sizes="64px" className="object-cover" />
                ) : (
                  <Monogram className="text-2xl" />
                )}
              </span>
              <span className="inline-flex items-center gap-2.5 rounded-full border border-emerald-600/25 bg-emerald-500/10 px-4 py-1.5 text-sm font-medium text-emerald-900 dark:border-emerald-400/30 dark:text-emerald-100">
                <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                <span className="md:hidden">{t.hero.statusShort}</span>
                <span className="hidden md:inline">{t.hero.status}</span>
              </span>
            </motion.div>
            <motion.p {...enter(1)} className="mt-7 text-sm font-medium tracking-wide text-neutral-500 md:text-base dark:text-neutral-400">
              {t.hero.kicker}
            </motion.p>
            <motion.h1 {...enter(2)} className="mt-2 text-5xl font-semibold leading-[1.02] tracking-tight md:text-7xl">
              {t.hero.name}
            </motion.h1>
            <motion.p
              {...enter(3)}
              className="mt-5 bg-gradient-to-r from-blue-600 via-violet-600 to-cyan-500 bg-clip-text text-2xl font-semibold leading-tight tracking-tight text-transparent md:text-4xl dark:from-blue-400 dark:via-violet-400 dark:to-cyan-300"
            >
              {t.hero.headline}
            </motion.p>
            <motion.p {...enter(4)} className="mt-5 max-w-xl text-base leading-relaxed text-neutral-600 md:text-lg dark:text-neutral-300">
              {t.hero.intro}
            </motion.p>
            <motion.div {...enter(5)} className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href={CV_URL}
                download
                data-umami-event="Descargar CV"
                data-umami-event-lugar="portada"
                className={`${btn} bg-neutral-900 text-white hover:bg-neutral-700 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200`}
              >
                <Download aria-hidden className="h-4 w-4" />
                {t.hero.cv}
              </a>
              <a
                href="#contacto"
                data-umami-event="Contactar"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToId("contacto");
                }}
                className={`${btn} ${pill}`}
              >
                <Mail aria-hidden className="h-4 w-4" />
                {t.hero.contact}
              </a>
              {/* En celular LinkedIn ya está en el encabezado: aquí solo desde tablet */}
              <span className="hidden sm:contents">
                <a
                  href={LINKEDIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t.nav.linkedinLabel}
                  data-umami-event="LinkedIn"
                  data-umami-event-lugar="portada"
                  className={`${pill} h-12 w-12 justify-center`}
                >
                  <LinkedInIcon className="h-5 w-5 text-[#0A66C2] dark:text-[#4c9be8]" />
                </a>
              </span>
            </motion.div>
          </div>

          <motion.div {...enter(3)} className="mx-auto hidden w-full max-w-sm md:block">
            <PortraitCard t={t} />
          </motion.div>
        </div>

        <motion.dl
          {...enter(6)}
          className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-black/5 bg-black/5 md:mt-16 md:grid-cols-4 dark:border-white/10 dark:bg-white/10"
        >
          {t.hero.stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse justify-end gap-1.5 bg-[#f5f5f7]/90 p-5 md:p-7 dark:bg-[#0b0b0e]/90">
              <dt className="text-xs leading-snug text-neutral-500 md:text-sm dark:text-neutral-400">{s.label}</dt>
              <dd className="text-2xl font-semibold tracking-tight md:text-4xl">{s.value}</dd>
            </div>
          ))}
        </motion.dl>
      </div>
    </section>
  );
}

/* ───────────── Página ───────────── */
// Animación de deslizamiento del visor de certificados
const slide = {
  enter: (d: number) => ({ x: d > 0 ? 160 : d < 0 ? -160 : 0, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (d: number) => ({ x: d > 0 ? -160 : d < 0 ? 160 : 0, opacity: 0 }),
};

export default function Page() {
  const [lang, setLang] = useState<Lang>("es");
  const [tab, setTab] = useState<CertTab>("destacadas");
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const [dir, setDir] = useState(0);
  const [toast, setToast] = useState<ToastData>(null);
  const closeToast = useCallback(() => setToast(null), []);
  const t = dict[lang];

  // Certificados de la pestaña activa: el visor navega solo dentro de esta lista
  const visible = useMemo(
    () => (tab === "destacadas" ? destacadas : certificados.filter((c) => c.cat === tab)),
    [tab],
  );
  const n = visible.length;
  const isOpen = openIdx !== null;
  const active = openIdx === null ? null : visible[openIdx];

  // Anterior / siguiente con salto circular (del último al primero y viceversa)
  const go = useCallback(
    (d: 1 | -1) => {
      setDir(d);
      setOpenIdx((i) => (i === null ? i : (i + d + n) % n));
    },
    [n]
  );

  // Visor: Esc cierra, ← → navegan, y se bloquea el scroll del fondo
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenIdx(null);
      if (e.key === "ArrowRight" && n > 1) go(1);
      if (e.key === "ArrowLeft" && n > 1) go(-1);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [isOpen, n, go]);

  // Precarga la imagen anterior y la siguiente para que el cambio sea inmediato
  useEffect(() => {
    if (openIdx === null || n < 2) return;
    [1, -1].forEach((d) => {
      const im = new window.Image();
      im.src = visible[(openIdx + d + n) % n].file;
    });
  }, [openIdx, n, visible]);
  // Hasta qué sección baja la gente: un evento por sección, la primera vez que su inicio entra en pantalla
  useEffect(() => {
    const seen = new Set<string>();
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting && !seen.has(e.target.id)) {
            seen.add(e.target.id);
            window.umami?.track("Sección vista", { seccion: e.target.id });
          }
        }),
      { rootMargin: "0px 0px -40% 0px" }
    );
    NAV_ITEMS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  const spans = ["md:col-span-3", "md:col-span-3", "md:col-span-3", "md:col-span-3", "md:col-span-6"];

  return (
    <main className="relative min-h-screen overflow-x-clip bg-[#f5f5f7] text-neutral-900 antialiased dark:bg-black dark:text-neutral-100">
      <FloatingWords words={t.words} />

      {/* Encabezado con fondo difuminado: el contenido ya no pasa por debajo de los botones */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-black/5 bg-[#f5f5f7]/70 backdrop-blur-xl dark:border-white/5 dark:bg-black/55">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5">
          <a
            href="#inicio"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="rounded text-sm font-semibold tracking-tight focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500"
          >
            AJA
          </a>
          {/* Menú de secciones en pantallas grandes (en celular y tablet está la barra de abajo) */}
          <nav aria-label={t.dock.label} className="hidden items-center gap-7 text-sm lg:flex">
            {NAV_ITEMS.map(({ id, key }) => (
              <a
                key={id}
                href={`#${id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToId(id);
                }}
                className="rounded text-neutral-600 transition hover:text-neutral-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500 dark:text-neutral-300 dark:hover:text-white"
              >
                {t.dock[key]}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <a
              href={CV_URL}
              download
              aria-label={t.nav.cvLabel}
              title={t.nav.cvLabel}
              data-umami-event="Descargar CV"
              data-umami-event-lugar="encabezado"
              className={`${pill} px-3 py-1.5 text-sm`}
            >
              <Download aria-hidden className="h-4 w-4" />
              {t.nav.cv}
            </a>
            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t.nav.linkedinLabel}
              title={t.nav.linkedinLabel}
              data-umami-event="LinkedIn"
              data-umami-event-lugar="encabezado"
              className={`${pill} h-[34px] w-[34px] justify-center`}
            >
              <LinkedInIcon className="h-4 w-4 text-[#0A66C2] dark:text-[#4c9be8]" />
            </a>
            <ThemeToggle labels={t.nav} />
            <button
              onClick={() => setLang(lang === "es" ? "en" : "es")}
              aria-label={t.nav.toggleLabel}
              className="rounded-full border border-black/10 bg-white/60 px-4 py-1.5 text-sm font-medium backdrop-blur-xl transition hover:bg-white/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500 dark:border-white/15 dark:bg-white/10 dark:hover:bg-white/20"
            >
              {t.nav.toggle}
            </button>
          </div>
        </div>
      </header>

      <Dock labels={t.dock} />
      <Toast toast={toast} onClose={closeToast} />

      <Hero t={t} />

      <div className="relative">
        <ParallaxBlobs />

        <div className="relative z-10 mx-auto max-w-6xl px-6">
          {/* Experiencia */}
          <section id="experiencia" className="scroll-mt-16 pb-20 pt-16 md:pb-28 md:pt-20">
            <SectionTitle>{t.exp.title}</SectionTitle>
            <div className="space-y-16 md:space-y-24">
              {t.exp.items.map((p, i) => (
                <ExpCard key={p.title} item={p} src={EXP_IMAGES[i]} flip={i % 2 === 1} labels={t.exp} />
              ))}
            </div>
          </section>

          {/* Habilidades — bento con los 6 temas principales por grupo */}
          <section id="habilidades" className="scroll-mt-16 py-20 md:py-28">
            <SectionTitle>{t.skills.title}</SectionTitle>
            <div className="grid gap-4 md:grid-cols-6">
              {t.skills.cats.map((c, i) => (
                <SkillCard key={c.name} cat={c} className={spans[i]} delay={i * 0.06} labels={t.skills} />
              ))}
            </div>
          </section>

          {/* Certificaciones — tabs + lightbox */}
          <section id="certificaciones" className="scroll-mt-16 py-20 md:py-28">
            <SectionTitle>{t.learn.title}</SectionTitle>
            <Reveal>
              <p className="mb-6 text-neutral-500">
                {t.learn.langTitle}: {t.learn.langs.join(", ")}
              </p>
              <div
                role="tablist"
                className="mb-8 inline-flex flex-wrap gap-1 rounded-full border border-black/5 bg-white/60 p-1 backdrop-blur-xl dark:border-white/10 dark:bg-white/5"
              >
                {TABS.map((k) => (
                  <button
                    key={k}
                    role="tab"
                    aria-selected={tab === k}
                    onClick={() => setTab(k)}
                    className="relative rounded-full px-5 py-2 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500"
                  >
                    {tab === k && (
                      <motion.span
                        layoutId="tab-pill"
                        className="absolute inset-0 rounded-full bg-neutral-900 dark:bg-white"
                        transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                      />
                    )}
                    <span className={`relative ${tab === k ? "text-white dark:text-black" : ""}`}>
                      {t.learn.tabs[k]}
                    </span>
                  </button>
                ))}
              </div>
            </Reveal>

            <AnimatePresence mode="wait">
              <motion.div
                key={tab}
                role="tabpanel"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3 }}
                className={
                  tab === "finanzas"
                    ? "grid max-h-[34rem] grid-cols-2 gap-3 overflow-y-auto pr-2 md:grid-cols-4 lg:grid-cols-5"
                    : tab === "industria"
                      ? "grid max-h-[34rem] gap-4 overflow-y-auto pr-2 sm:grid-cols-2 lg:grid-cols-4"
                      : tab === "destacadas"
                        ? "grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
                        : "grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
                }
              >
                {visible.map((c, i) => (
                  <Thumb
                    key={c.file}
                    cert={c}
                    codeLabel={t.learn.code}
                    onOpen={() => {
                      setDir(0);
                      setOpenIdx(i);
                    }}
                  />
                ))}
              </motion.div>
            </AnimatePresence>
          </section>

          {/* Próximos proyectos */}
          <section id="proyectos" className="scroll-mt-16 py-20 md:py-28">
            <div className="mb-12 flex items-end justify-between gap-4">
              <Reveal>
                <h2 className="text-4xl font-semibold tracking-tight md:text-6xl">{t.blog.title}</h2>
              </Reveal>
              <span className="mb-2 rounded-full border border-black/10 px-3 py-1 text-sm text-neutral-500 dark:border-white/15">
                {t.blog.soon}
              </span>
            </div>
            <div className="grid auto-rows-[12rem] grid-cols-2 gap-4 md:grid-cols-4">
              {t.blog.cases.map((c, i) => (
                <ProjectTile key={c} src={PROJECT_IMAGES[i]} label={c} delay={i * 0.05} className={PROJECT_SPANS[i]} />
              ))}
            </div>
          </section>
        </div>

        <ContactFooter t={t} onCopied={() => setToast({ id: Date.now(), message: t.contact.copied })} />
      </div>

      {/* Visor de certificados */}
      <AnimatePresence>
        {active && openIdx !== null && (
          <motion.div
            key="lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={active.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpenIdx(null)}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.85, opacity: 0, y: 24 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", damping: 26, stiffness: 260 }}
              onClick={(e) => e.stopPropagation()}
              className="relative h-[78vh] w-[92vw] max-w-5xl"
            >
              <AnimatePresence initial={false} custom={dir}>
                <motion.div
                  key={active.file}
                  custom={dir}
                  variants={slide}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ type: "spring", damping: 30, stiffness: 300 }}
                  drag={n > 1 ? "x" : false}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.6}
                  onDragEnd={(_, info: PanInfo) => {
                    if (Math.abs(info.offset.x) > 80 || Math.abs(info.velocity.x) > 500) {
                      go(info.offset.x < 0 ? 1 : -1);
                    }
                  }}
                  className={`absolute inset-0 ${n > 1 ? "cursor-grab active:cursor-grabbing" : ""}`}
                >
                  <Image
                    src={active.file}
                    alt={active.title}
                    fill
                    sizes="92vw"
                    draggable={false}
                    className="rounded-2xl object-contain"
                  />
                </motion.div>
              </AnimatePresence>
              <span className="absolute -top-12 left-0 text-sm text-white/80">
                {openIdx + 1} / {n}
              </span>
              <button
                onClick={() => setOpenIdx(null)}
                aria-label={t.learn.close}
                className="absolute -top-12 right-0 rounded-full border border-white/30 bg-white/10 px-4 py-1.5 text-sm text-white backdrop-blur-md hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
              >
                ✕ {t.learn.close}
              </button>
              <p className="absolute -bottom-10 inset-x-0 text-center text-sm text-white">
                {active.title}
                {active.code && (
                  <span className="text-white/70">
                    {" · "}
                    {t.learn.code}: <span className="font-mono">{active.code}</span>
                  </span>
                )}
              </p>
            </motion.div>

            {n > 1 && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    go(-1);
                  }}
                  aria-label={t.nav.prev}
                  className="absolute left-3 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-white/10 text-3xl text-white backdrop-blur-md hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white md:left-6"
                >
                  ‹
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    go(1);
                  }}
                  aria-label={t.nav.next}
                  className="absolute right-3 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-white/10 text-3xl text-white backdrop-blur-md hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white md:right-6"
                >
                  ›
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
