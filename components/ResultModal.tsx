"use client";

import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { RouletteItem } from "@/types";

interface Props {
  winner: RouletteItem | null;
  onClose: () => void;
}

export default function ResultModal({ winner, onClose }: Props) {
  useEffect(() => {
    if (!winner) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [winner, onClose]);

  return (
    <AnimatePresence>
      {winner && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <motion.div
            className="relative z-10 rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl border border-white/20"
            style={{ background: "linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)" }}
            initial={{ scale: 0.5, opacity: 0, y: 40 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.5, opacity: 0, y: 40 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* 星の装飾 */}
            <motion.div
              className="text-5xl mb-4"
              animate={{ rotate: [0, 10, -10, 10, 0], scale: [1, 1.2, 1] }}
              transition={{ duration: 1, repeat: 2 }}
            >
              🎉
            </motion.div>

            <p className="text-purple-300 text-sm font-medium uppercase tracking-widest mb-2">
              当選結果
            </p>

            {/* 色バッジ */}
            <div className="flex justify-center mb-4">
              <div
                className="w-16 h-16 rounded-full border-4 border-white/30 shadow-lg"
                style={{ backgroundColor: winner.color }}
              />
            </div>

            <motion.h2
              className="text-3xl font-bold text-white mb-6 break-all"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              {winner.label}
            </motion.h2>

            <button
              onClick={onClose}
              className="w-full py-3 px-6 rounded-xl font-bold text-white transition-all duration-200 hover:scale-105 active:scale-95"
              style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}
            >
              閉じる
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
