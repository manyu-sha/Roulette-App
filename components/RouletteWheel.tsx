"use client";

import { useEffect, useRef } from "react";
import type { RouletteItem } from "@/types";

interface Props {
  items: RouletteItem[];
  rotation: number;
  size?: number;
}

export default function RouletteWheel({ items, rotation, size = 480 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || items.length === 0) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const displaySize = size;
    canvas.width = displaySize * dpr;
    canvas.height = displaySize * dpr;
    canvas.style.width = `${displaySize}px`;
    canvas.style.height = `${displaySize}px`;
    ctx.scale(dpr, dpr);

    const cx = displaySize / 2;
    const cy = displaySize / 2;
    const radius = displaySize / 2 - 8;
    const segmentAngle = (2 * Math.PI) / items.length;
    const rotRad = (rotation * Math.PI) / 180;

    ctx.clearRect(0, 0, displaySize, displaySize);

    // 外枠グロー
    ctx.save();
    ctx.shadowColor = "rgba(139, 92, 246, 0.6)";
    ctx.shadowBlur = 20;
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 4, 0, 2 * Math.PI);
    ctx.strokeStyle = "rgba(139, 92, 246, 0.8)";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();

    // セグメント描画
    items.forEach((item, i) => {
      const startAngle = rotRad + i * segmentAngle - Math.PI / 2;
      const endAngle = startAngle + segmentAngle;

      // セグメント塗り
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = item.color;
      ctx.fill();

      // セグメント境界線
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, startAngle, endAngle);
      ctx.closePath();
      ctx.strokeStyle = "rgba(255,255,255,0.3)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // テキスト描画
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(startAngle + segmentAngle / 2);
      ctx.textAlign = "right";
      ctx.fillStyle = "#ffffff";
      ctx.shadowColor = "rgba(0,0,0,0.5)";
      ctx.shadowBlur = 4;

      const maxTextRadius = radius - 12;
      const fontSize = Math.max(10, Math.min(16, (radius * segmentAngle) / (item.label.length + 1) * 0.8));
      ctx.font = `bold ${fontSize}px 'Noto Sans JP', sans-serif`;

      const text = item.label.length > 12 ? item.label.slice(0, 11) + "…" : item.label;
      ctx.fillText(text, maxTextRadius, fontSize / 3);
      ctx.restore();
    });

    // 中央の円（ハブ）
    const hubGradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, 28);
    hubGradient.addColorStop(0, "#a78bfa");
    hubGradient.addColorStop(1, "#7c3aed");
    ctx.beginPath();
    ctx.arc(cx, cy, 28, 0, 2 * Math.PI);
    ctx.fillStyle = hubGradient;
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.4)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // ハブ内の装飾
    ctx.beginPath();
    ctx.arc(cx, cy, 12, 0, 2 * Math.PI);
    ctx.fillStyle = "rgba(255,255,255,0.2)";
    ctx.fill();
  }, [items, rotation, size]);

  return (
    <div className="relative flex items-center justify-center">
      {/* ポインター（上部） */}
      <div className="absolute -top-2 left-1/2 -translate-x-1/2 z-10">
        <div
          className="w-0 h-0"
          style={{
            borderLeft: "14px solid transparent",
            borderRight: "14px solid transparent",
            borderTop: "32px solid #7c3aed",
            filter: "drop-shadow(0 0 8px rgba(139,92,246,0.8))",
          }}
        />
      </div>
      <canvas ref={canvasRef} className="rounded-full" />
    </div>
  );
}
