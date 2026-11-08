"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";

export type ToastData = { id: number; message: string } | null;

/**
 * Notificación estilo "Isla Dinámica": una píldora negra que cae desde el centro superior,
 * se queda `duration` ms y se recoge. Cambiar `toast.id` reinicia el temporizador.
 */
export default function Toast({
  toast,
  onClose,
  duration = 3000,
}: {
  toast: ToastData;
  onClose: () => void;
  duration?: number;
}) {
  const id = toast?.id;

  useEffect(() => {
    if (id === undefined) return;
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [id, duration, onClose]);

  return (
    // La región aria-live siempre existe para que los lectores de pantalla anuncien el mensaje
    <div
      aria-live="polite"
      role="status"
      className="pointer-events-none fixed inset-x-0 top-3 z-[70] flex justify-center"
    >
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ y: -64, scale: 0.6, opacity: 0, filter: "blur(6px)" }}
            animate={{ y: 0, scale: 1, opacity: 1, filter: "blur(0px)" }}
            exit={{ y: -48, scale: 0.7, opacity: 0, filter: "blur(6px)" }}
            transition={{ type: "spring", stiffness: 420, damping: 30 }}
            className="flex items-center gap-2.5 rounded-full bg-black py-2 pl-2 pr-5 text-sm font-medium text-white shadow-2xl shadow-black/30 ring-1 ring-white/10"
          >
            <motion.span
              initial={{ scale: 0, rotate: -45 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 18, delay: 0.1 }}
              className="flex h-6 w-6 items-center justify-center rounded-full bg-green-500"
            >
              <Check aria-hidden strokeWidth={3} className="h-3.5 w-3.5" />
            </motion.span>
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
