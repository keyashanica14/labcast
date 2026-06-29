import React, { useEffect } from "react";
import { CheckCircle, AlertTriangle, X, Info } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ToastProps {
  message: string;
  type?: "success" | "error" | "info";
  onClose: () => void;
  duration?: number;
}

export function Toast({ message, type = "info", onClose, duration = 3000 }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [onClose, duration]);

  const config = {
    success: {
      bg: "bg-emerald-950/80 border-emerald-500/30 text-emerald-200",
      icon: <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />,
    },
    error: {
      bg: "bg-rose-950/80 border-rose-500/30 text-rose-200",
      icon: <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />,
    },
    info: {
      bg: "bg-[#0F172A]/90 border-indigo-500/30 text-indigo-200",
      icon: <Info className="w-5 h-5 text-indigo-400 shrink-0" />,
    },
  };

  const currentConfig = config[type];

  return (
    <motion.div
      initial={{ opacity: 0, y: -20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.95 }}
      className={`fixed top-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-4 py-3 rounded-xl border backdrop-blur-md shadow-2xl ${currentConfig.bg} max-w-sm w-11/12 sm:w-auto`}
      id="app-toast"
    >
      {currentConfig.icon}
      <p className="text-sm font-medium tracking-wide flex-1 leading-relaxed">
        {message}
      </p>
      <button
        onClick={onClose}
        className="p-1 hover:bg-white/10 rounded-lg transition-colors text-white/40 hover:text-white"
        aria-label="Close"
      >
        <X className="w-4 h-4" />
      </button>
    </motion.div>
  );
}
