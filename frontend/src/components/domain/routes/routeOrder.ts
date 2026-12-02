import type { RoutePointPayload } from "@/lib/types";

function isMoveValid(from: number, to: number): boolean {
  return Number.isInteger(from) && Number.isInteger(to) && from >= 0 && to >= 0;
}

function shiftedIndex(index: number, from: number, to: number): number {
  if (index === from) return to;
  if (from < to && index > from && index <= to) return index - 1;
  if (from > to && index >= to && index < from) return index + 1;
  return index;
}

export function reorderRoutePoints(
  points: readonly RoutePointPayload[],
  from: number,
  to: number,
): RoutePointPayload[] {
  const next = [...points];
  if (!isMoveValid(from, to) || from >= next.length || to >= next.length || from === to) return next;

  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

export function remapIndexedValues<T>(
  values: Record<string, T>,
  from: number,
  to: number,
): Record<string, T> {
  if (!isMoveValid(from, to) || from === to) return { ...values };

  const result: Record<string, T> = {};
  for (const [key, value] of Object.entries(values)) {
    const match = /^(\d+)-(.+)$/.exec(key);
    if (!match) {
      result[key] = value;
      continue;
    }
    result[`${shiftedIndex(Number(match[1]), from, to)}-${match[2]}`] = value;
  }
  return result;
}
