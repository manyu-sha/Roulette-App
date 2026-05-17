"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import RouletteWheel from "@/components/RouletteWheel";
import ItemList from "@/components/ItemList";
import ResultModal from "@/components/ResultModal";
import ConfettiEffect from "@/components/ConfettiEffect";
import HistoryPanel from "@/components/HistoryPanel";
import { useRoulette } from "@/hooks/useRoulette";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import type { RouletteItem, SpinResult } from "@/types";

const DEFAULT_ITEMS: RouletteItem[] = [
  { id: "1", label: "ピザ", color: "#7c3aed" },
  { id: "2", label: "ラーメン", color: "#4f46e5" },
  { id: "3", label: "寿司", color: "#0891b2" },
  { id: "4", label: "焼肉", color: "#059669" },
  { id: "5", label: "カレー", color: "#d97706" },
  { id: "6", label: "パスタ", color: "#dc2626" },
];

export default function Home() {
  const [items, setItems] = useLocalStorage<RouletteItem[]>("roulette-items", DEFAULT_ITEMS);
  const [history, setHistory] = useLocalStorage<SpinResult[]>("roulette-history", []);
  const [showModal, setShowModal] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [wheelSize, setWheelSize] = useState(480);

  const { state, rotation, winner, spin, stop, reset } = useRoulette(items);

  // ウィンドウサイズに応じてホイールサイズを調整
  useEffect(() => {
    const updateSize = () => {
      const vw = window.innerWidth;
      if (vw < 480) setWheelSize(Math.min(vw - 32, 340));
      else if (vw < 768) setWheelSize(380);
      else setWheelSize(480);
    };
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  // 停止時の処理
  useEffect(() => {
    if (state === "stopped" && winner) {
      const result: SpinResult = { item: winner, timestamp: Date.now() };
      setHistory((prev) => [...prev, result]);
      setShowConfetti(true);
      setTimeout(() => {
        setShowModal(true);
        setShowConfetti(false);
      }, 800);
    }
  }, [state, winner, setHistory]);

  const handleClose = useCallback(() => {
    setShowModal(false);
    reset();
  }, [reset]);

  const isSpinning = state === "spinning" || state === "decelerating";

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        background: "linear-gradient(135deg, #0f0a1e 0%, #1a0a3e 50%, #0f0a2e 100%)",
      }}
    >
      {/* 背景装飾 */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute top-1/4 -left-32 w-96 h-96 rounded-full opacity-10"
          style={{ background: "radial-gradient(circle, #7c3aed, transparent)" }}
        />
        <div
          className="absolute bottom-1/4 -right-32 w-96 h-96 rounded-full opacity-10"
          style={{ background: "radial-gradient(circle, #4f46e5, transparent)" }}
        />
        <div
          className="absolute top-3/4 left-1/3 w-64 h-64 rounded-full opacity-5"
          style={{ background: "radial-gradient(circle, #a78bfa, transparent)" }}
        />
      </div>

      {/* ヘッダー */}
      <header className="relative z-10 flex items-center justify-between px-4 py-4 md:px-8">
        <h1 className="text-xl md:text-2xl font-bold text-white">
          <span className="text-transparent bg-clip-text"
            style={{ backgroundImage: "linear-gradient(135deg, #a78bfa, #818cf8)" }}>
            ✨ ルーレット
          </span>
        </h1>
        <div className="flex gap-2">
          <button
            onClick={() => setShowHistory((v) => !v)}
            className="px-3 py-1.5 rounded-xl text-sm text-white/60 hover:text-white hover:bg-white/10 transition-all border border-white/10"
          >
            📋 履歴 {history.length > 0 && <span className="text-purple-400">({history.length})</span>}
          </button>
        </div>
      </header>

      {/* メインコンテンツ */}
      <main className="relative z-10 flex-1 flex flex-col lg:flex-row items-start justify-center gap-6 px-4 pb-8 md:px-8 max-w-7xl mx-auto w-full">
        {/* ルーレット側 */}
        <div className="flex-1 flex flex-col items-center gap-6 w-full max-w-lg mx-auto lg:mx-0">
          {/* ホイール */}
          <div className="relative w-full flex justify-center pt-4">
            <RouletteWheel items={items} rotation={rotation} size={wheelSize} />
          </div>

          {/* ステータス表示 */}
          <div className="h-6">
            <AnimatePresence mode="wait">
              {isSpinning && (
                <motion.p
                  key="spinning"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="text-center text-purple-300 text-sm"
                >
                  🎲 抽選中...
                </motion.p>
              )}
              {state === "idle" && items.length < 2 && (
                <motion.p
                  key="need-items"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center text-white/40 text-sm"
                >
                  項目を2つ以上追加してください
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          {/* ボタン */}
          <div className="flex gap-3 w-full max-w-xs">
            {state === "idle" ? (
              <motion.button
                onClick={spin}
                disabled={items.length < 2}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="flex-1 py-4 rounded-2xl font-bold text-white text-lg shadow-lg disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                style={{
                  background: "linear-gradient(135deg, #7c3aed, #4f46e5)",
                  boxShadow: "0 0 20px rgba(124, 58, 237, 0.4)",
                }}
              >
                🎰 スタート
              </motion.button>
            ) : isSpinning ? (
              <motion.button
                onClick={stop}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="flex-1 py-4 rounded-2xl font-bold text-white text-lg shadow-lg transition-all"
                style={{
                  background: "linear-gradient(135deg, #dc2626, #b91c1c)",
                  boxShadow: "0 0 20px rgba(220, 38, 38, 0.4)",
                }}
              >
                ⛔ ストップ
              </motion.button>
            ) : (
              <motion.button
                onClick={reset}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="flex-1 py-4 rounded-2xl font-bold text-white text-lg shadow-lg transition-all"
                style={{
                  background: "linear-gradient(135deg, #059669, #047857)",
                  boxShadow: "0 0 20px rgba(5, 150, 105, 0.4)",
                }}
              >
                🔄 もう一度
              </motion.button>
            )}
          </div>

          {/* 履歴（モバイル表示） */}
          <AnimatePresence>
            {showHistory && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="w-full overflow-hidden"
              >
                <HistoryPanel
                  history={history}
                  onClear={() => setHistory([])}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 項目管理側 */}
        <div className="w-full lg:w-80 xl:w-96 flex-shrink-0">
          <div
            className="rounded-2xl p-5 border border-white/10"
            style={{ background: "rgba(255,255,255,0.05)", backdropFilter: "blur(12px)" }}
          >
            <h2 className="text-white font-bold text-base mb-4 flex items-center gap-2">
              <span
                className="w-2 h-2 rounded-full inline-block"
                style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}
              />
              項目管理
            </h2>
            <ItemList items={items} onChange={setItems} disabled={isSpinning} />
          </div>

          {/* デスクトップ履歴 */}
          <AnimatePresence>
            {showHistory && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="mt-4"
              >
                <HistoryPanel
                  history={history}
                  onClear={() => setHistory([])}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* エフェクト */}
      <ConfettiEffect trigger={showConfetti} />
      <ResultModal winner={showModal ? winner : null} onClose={handleClose} />
    </div>
  );
}
