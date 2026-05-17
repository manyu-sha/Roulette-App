"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { RouletteItem } from "@/types";

const PRESET_COLORS = [
  "#7c3aed", "#4f46e5", "#0891b2", "#059669",
  "#d97706", "#dc2626", "#db2777", "#9333ea",
  "#2563eb", "#16a34a", "#ca8a04", "#ea580c",
];

const generateId = () => Math.random().toString(36).slice(2);

interface Props {
  items: RouletteItem[];
  onChange: (items: RouletteItem[]) => void;
  disabled?: boolean;
}

export default function ItemList({ items, onChange, disabled }: Props) {
  const [newLabel, setNewLabel] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editLabel, setEditLabel] = useState("");

  const addItem = () => {
    const label = newLabel.trim();
    if (!label) return;
    const color = PRESET_COLORS[items.length % PRESET_COLORS.length];
    onChange([...items, { id: generateId(), label, color }]);
    setNewLabel("");
  };

  const removeItem = (id: string) => {
    onChange(items.filter((item) => item.id !== id));
  };

  const startEdit = (item: RouletteItem) => {
    setEditingId(item.id);
    setEditLabel(item.label);
  };

  const commitEdit = (id: string) => {
    if (!editLabel.trim()) return;
    onChange(items.map((item) => (item.id === id ? { ...item, label: editLabel.trim() } : item)));
    setEditingId(null);
  };

  const changeColor = (id: string, color: string) => {
    onChange(items.map((item) => (item.id === id ? { ...item, color } : item)));
  };

  return (
    <div className="flex flex-col gap-4">
      {/* 追加フォーム */}
      <div className="flex gap-2">
        <input
          type="text"
          value={newLabel}
          onChange={(e) => setNewLabel(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addItem()}
          placeholder="項目を入力..."
          disabled={disabled}
          className="flex-1 px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/40 focus:outline-none focus:border-purple-400 focus:bg-white/15 transition-all text-sm disabled:opacity-50"
        />
        <button
          onClick={addItem}
          disabled={disabled || !newLabel.trim()}
          className="px-4 py-2.5 rounded-xl font-bold text-white text-sm transition-all duration-200 hover:scale-105 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
          style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}
        >
          追加
        </button>
      </div>

      {/* 項目リスト */}
      <div className="flex flex-col gap-2 max-h-72 overflow-y-auto pr-1 custom-scrollbar">
        <AnimatePresence initial={false}>
          {items.map((item, index) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20, height: 0 }}
              transition={{ duration: 0.2 }}
              className="flex items-center gap-2 p-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors group"
            >
              {/* 番号 */}
              <span className="text-white/40 text-xs w-5 text-center flex-shrink-0">{index + 1}</span>

              {/* 色ドット（クリックでカラーピッカー） */}
              <div className="relative flex-shrink-0">
                <div
                  className="w-6 h-6 rounded-full border-2 border-white/30 cursor-pointer hover:scale-110 transition-transform"
                  style={{ backgroundColor: item.color }}
                />
                <input
                  type="color"
                  value={item.color}
                  onChange={(e) => changeColor(item.id, e.target.value)}
                  disabled={disabled}
                  className="absolute inset-0 opacity-0 cursor-pointer w-6 h-6"
                />
              </div>

              {/* ラベル編集 */}
              {editingId === item.id ? (
                <input
                  autoFocus
                  value={editLabel}
                  onChange={(e) => setEditLabel(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") commitEdit(item.id);
                    if (e.key === "Escape") setEditingId(null);
                  }}
                  onBlur={() => commitEdit(item.id)}
                  className="flex-1 px-2 py-0.5 rounded-lg bg-white/20 text-white text-sm focus:outline-none border border-purple-400"
                />
              ) : (
                <span
                  className="flex-1 text-white text-sm truncate cursor-pointer hover:text-purple-300 transition-colors"
                  onDoubleClick={() => !disabled && startEdit(item)}
                  title={item.label}
                >
                  {item.label}
                </span>
              )}

              {/* ボタン群 */}
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                <button
                  onClick={() => !disabled && startEdit(item)}
                  disabled={disabled}
                  className="p-1 rounded-lg hover:bg-white/20 text-white/60 hover:text-white transition-all text-xs disabled:opacity-30"
                  title="編集"
                >
                  ✏️
                </button>
                <button
                  onClick={() => !disabled && removeItem(item.id)}
                  disabled={disabled}
                  className="p-1 rounded-lg hover:bg-red-500/30 text-white/60 hover:text-red-400 transition-all text-xs disabled:opacity-30"
                  title="削除"
                >
                  🗑️
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {items.length === 0 && (
          <div className="text-center py-8 text-white/30 text-sm">
            項目を追加してください
          </div>
        )}
      </div>

      {/* 項目数表示 */}
      {items.length > 0 && (
        <p className="text-white/30 text-xs text-right">{items.length} 項目</p>
      )}
    </div>
  );
}
