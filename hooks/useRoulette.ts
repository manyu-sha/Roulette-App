"use client";

import { useState, useRef, useCallback } from "react";
import type { RouletteItem, RouletteState, SpinResult } from "@/types";

const MIN_SPIN_DURATION = 3000;
const MAX_SPIN_DURATION = 6000;
const MIN_ROTATIONS = 5;
const MAX_ROTATIONS = 12;

export function useRoulette(items: RouletteItem[]) {
  const [state, setState] = useState<RouletteState>("idle");
  const [rotation, setRotation] = useState(0);
  const [winner, setWinner] = useState<RouletteItem | null>(null);
  const animationRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const startRotationRef = useRef<number>(0);
  const targetRotationRef = useRef<number>(0);
  const durationRef = useRef<number>(0);

  const easeOut = (t: number): number => {
    return 1 - Math.pow(1 - t, 4);
  };

  const getWinnerFromAngle = useCallback(
    (angle: number): RouletteItem => {
      const normalized = ((angle % 360) + 360) % 360;
      // ポインターは上（270度 or -90度）を指す。0度を基準に変換
      const pointer = (270 - normalized + 360) % 360;
      const segmentAngle = 360 / items.length;
      const index = Math.floor(pointer / segmentAngle) % items.length;
      return items[index];
    },
    [items]
  );

  const spin = useCallback(() => {
    if (state !== "idle" || items.length < 2) return;

    const duration = MIN_SPIN_DURATION + Math.random() * (MAX_SPIN_DURATION - MIN_SPIN_DURATION);
    const extraRotations = MIN_ROTATIONS + Math.random() * (MAX_ROTATIONS - MIN_ROTATIONS);
    const randomStop = Math.random() * 360;
    const targetDelta = extraRotations * 360 + randomStop;

    startTimeRef.current = performance.now();
    startRotationRef.current = rotation;
    targetRotationRef.current = rotation + targetDelta;
    durationRef.current = duration;

    setState("spinning");

    const animate = (now: number) => {
      const elapsed = now - startTimeRef.current;
      const progress = Math.min(elapsed / durationRef.current, 1);
      const easedProgress = easeOut(progress);
      const currentRotation =
        startRotationRef.current + (targetRotationRef.current - startRotationRef.current) * easedProgress;

      setRotation(currentRotation);

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        setRotation(targetRotationRef.current);
        const won = getWinnerFromAngle(targetRotationRef.current);
        setWinner(won);
        setState("stopped");
      }
    };

    animationRef.current = requestAnimationFrame(animate);
  }, [state, items, rotation, getWinnerFromAngle]);

  const stop = useCallback(() => {
    if (state !== "spinning") return;
    if (animationRef.current) cancelAnimationFrame(animationRef.current);

    // 現在の位置から緩やかに止まる
    const currentRot = rotation;
    const stopDelta = 90 + Math.random() * 270;
    const stopTarget = currentRot + stopDelta;

    startTimeRef.current = performance.now();
    startRotationRef.current = currentRot;
    targetRotationRef.current = stopTarget;
    durationRef.current = 1500;

    setState("decelerating");

    const animate = (now: number) => {
      const elapsed = now - startTimeRef.current;
      const progress = Math.min(elapsed / durationRef.current, 1);
      const easedProgress = easeOut(progress);
      const currentRotation =
        startRotationRef.current + (targetRotationRef.current - startRotationRef.current) * easedProgress;

      setRotation(currentRotation);

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        setRotation(targetRotationRef.current);
        const won = getWinnerFromAngle(targetRotationRef.current);
        setWinner(won);
        setState("stopped");
      }
    };

    animationRef.current = requestAnimationFrame(animate);
  }, [state, rotation, getWinnerFromAngle]);

  const reset = useCallback(() => {
    if (animationRef.current) cancelAnimationFrame(animationRef.current);
    setState("idle");
    setWinner(null);
  }, []);

  return { state, rotation, winner, spin, stop, reset };
}
