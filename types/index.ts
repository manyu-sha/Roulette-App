export interface RouletteItem {
  id: string;
  label: string;
  color: string;
  weight?: number;
}

export interface SpinResult {
  item: RouletteItem;
  timestamp: number;
}

export type RouletteState = "idle" | "spinning" | "decelerating" | "stopped";
