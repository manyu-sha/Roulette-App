"use client";

import { motion, AnimatePresence } from "framer-motion";
import type { SpinResult } from "@/types";

interface Props {
  history: SpinResult[];
  onClear: () => void;
}

export default function HistoryPanel({ history, onClear }: Props) {
  if (history.length === 0) return null;

  const formatTime = (ts: number) => {
    const d = new Date(ts);
    return d.toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-white/70 text-sm font-semibold">抽選履歴</h3>
        <button
          onClick={onClear}
          className="text-xs text-white/40 hover:text-red-400 transition-colors"
        >
          クリア
        </button>
      </div>
      <div className="flex flex-col gap-1.5 max-h-48 overflow-y-auto custom-scrollbar">
        <AnimatePresence initial={false}>
          {[...history].reverse().map((result, i) => (
            <motion.div
              key={result.timestamp}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, height: 0 }}
              className="flex items-center gap-2.5 py-1.5 px-2 rounded-lg hover:bg-white/5 transition-colors"
            >
              <span className="text-white/30 text-xs w-4 flex-shrink-0">{history.length - i}</span>
              <div
                className="w-3 h-3 rounded-full flex-shrink-0"
                style={{ backgroundColor: result.item.color }}
              />
              <span className="text-white text-sm flex-1 truncate">{result.item.label}</span>
              <span className="text-white/30 text-xs flex-shrink-0">{formatTime(result.timestamp)}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
