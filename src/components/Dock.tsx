"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  type MotionValue,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { Award, Briefcase, FolderKanban, House, Mail, Sparkles, type LucideIcon } from "lucide-react";

export type DockLabels = {
  label: string;
  home: string;
  experience: string;
  skills: string;
  certifications: string;
  projects: string;
  contact: string;
};

// id = id de la <section> en page.tsx
const ITEMS: { id: string; key: Exclude<keyof DockLabels, "label">; Icon: LucideIcon }[] = [
  { id: "inicio", key: "home", Icon: House },
  { id: "experiencia", key: "experience", Icon: Briefcase },
  { id: "habilidades", key: "skills", Icon: Sparkles },
  { id: "certificaciones", key: "certifications", Icon: Award },
  { id: "proyectos", key: "projects", Icon: FolderKanban },
  { id: "contacto", key: "contact", Icon: Mail },
];

const BASE = 44; // tamaño del icono en reposo (px); 44 = mínimo cómodo para el dedo
const MAX = 56; // tamaño máximo bajo el cursor
const RANGE = 120; // distancia (px) a la que deja de afectar la ampliación

function scrollToSection(id: string) {
  if (id === "inicio") {
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function DockIcon({
  id,
  label,
  Icon,
  mouseX,
  active,
}: {
  id: string;
  label: string;
  Icon: LucideIcon;
  mouseX: MotionValue<number>;
  active: boolean;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const reduce = useReducedMotion();
  const [hover, setHover] = useState(false);

  // Efecto macOS: el icono crece según lo cerca que esté el cursor
  const distance = useTransform(mouseX, (x) => {
    const r = ref.current?.getBoundingClientRect();
    return r ? x - (r.left + r.width / 2) : Infinity;
  });
  const target = useTransform(distance, [-RANGE, 0, RANGE], [BASE, reduce ? BASE : MAX, BASE]);
  const size = useSpring(target, { mass: 0.1, stiffness: 180, damping: 14 });

  return (
    <li className="relative flex items-end">
      <motion.button
        ref={ref}
        type="button"
        aria-label={label}
        aria-current={active ? "true" : undefined}
        onClick={() => scrollToSection(id)}
        onHoverStart={() => setHover(true)}
        onHoverEnd={() => setHover(false)}
        onFocus={() => setHover(true)}
        onBlur={() => setHover(false)}
        whileTap={{ scale: 0.9 }}
        style={{ width: size, height: size }}
        className="flex items-center justify-center rounded-2xl bg-white/80 text-neutral-800 shadow-sm ring-1 ring-black/5 transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500 dark:bg-white/10 dark:text-neutral-100 dark:ring-white/10 dark:hover:bg-white/20"
      >
        <Icon aria-hidden strokeWidth={1.8} className="h-[45%] w-[45%]" />
      </motion.button>

      {/* Punto bajo la sección activa, como las apps abiertas del Dock */}
      <span
        aria-hidden
        className={`absolute -bottom-1.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-neutral-800 transition-opacity dark:bg-neutral-200 ${
          active ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Tooltip: arriba del icono (el dock está abajo de la pantalla) */}
      <AnimatePresence>
        {hover && (
          <motion.span
            role="tooltip"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.15 }}
            className="pointer-events-none absolute bottom-full left-1/2 mb-3 -translate-x-1/2 whitespace-nowrap rounded-lg bg-neutral-900/85 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-md dark:bg-white/90 dark:text-neutral-900"
          >
            {label}
          </motion.span>
        )}
      </AnimatePresence>
    </li>
  );
}

export default function Dock({ labels }: { labels: DockLabels }) {
  const mouseX = useMotionValue(Infinity);
  const [active, setActive] = useState("inicio");

  // Marca la sección que ocupa el centro de la pantalla
  useEffect(() => {
    const els = ITEMS.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    els.forEach((el) => io.observe(el));
    // El footer es la última sección y quizá nunca llegue al centro: al tocar fondo, se marca
    const atBottom = () => {
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        setActive(ITEMS[ITEMS.length - 1].id);
      }
    };
    window.addEventListener("scroll", atBottom, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", atBottom);
    };
  }, []);

  // Abajo en celular y tablet; en pantallas grandes el menú está en el encabezado
  return (
    <nav
      aria-label={labels.label}
      className="fixed bottom-4 left-1/2 z-40 -translate-x-1/2 lg:hidden"
    >
      <motion.ul
        onMouseMove={(e) => mouseX.set(e.clientX)}
        onMouseLeave={() => mouseX.set(Infinity)}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.4 }}
        className="flex items-end gap-2 rounded-3xl border border-black/5 bg-white/50 px-2.5 py-2 shadow-lg shadow-black/5 backdrop-blur-2xl dark:border-white/10 dark:bg-neutral-900/50 dark:shadow-black/40"
      >
        {ITEMS.map(({ id, key, Icon }) => (
          <DockIcon
            key={id}
            id={id}
            label={labels[key]}
            Icon={Icon}
            mouseX={mouseX}
            active={active === id}
          />
        ))}
      </motion.ul>
    </nav>
  );
}
