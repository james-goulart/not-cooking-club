import { MAX_LINE_QUANTITY } from "@/domain";

export function clampQuantity(value: number, min = 1, max: number = MAX_LINE_QUANTITY): number {
  const floor = Math.min(min, max);
  const ceiling = Math.max(min, max);
  if (!Number.isFinite(value)) return floor;
  const truncated = Math.trunc(value);
  if (truncated < floor) return floor;
  if (truncated > ceiling) return ceiling;
  return truncated;
}
