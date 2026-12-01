"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { useBookLoop } from "@/lib/store";

export function ToastViewport() {
  const { toasts, dismissToast } = useBookLoop();

  return (
    <div className="fixed bottom-22 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-32px)] max-w-[398px] flex flex-col gap-2 pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            className="pointer-events-auto rounded-2xl bg-[#17152B] text-white px-4 py-3 shadow-xl flex items-center justify-between gap-2.5"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {toast.type === "error" ? (
                <AlertCircle className="w-4 h-4 text-[#F87171] shrink-0" />
              ) : toast.type === "info" ? (
                <Info className="w-4 h-4 text-[#C4B5FD] shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-[#4ADE80] shrink-0" />
              )}
              <span className="text-xs font-medium truncate">{toast.message}</span>
            </div>
            <button
              type="button"
              aria-label="Close notification"
              onClick={() => dismissToast(toast.id)}
              className="text-white/70 hover:text-white shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
