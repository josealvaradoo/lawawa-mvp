import type { CreateRouteInput, RoutePoint } from "@/lib/types";

const STORAGE_KEY = "wawa.route.draft";

export function emptyRouteDraft(): CreateRouteInput {
  return { name: "", points: [], isActive: true };
}

function isRoutePoint(value: unknown): value is RoutePoint {
  if (typeof value !== "object" || value === null) return false;
  const point = value as Record<string, unknown>;
  return (
    typeof point.x === "number" && Number.isFinite(point.x) &&
    typeof point.y === "number" && Number.isFinite(point.y)
  );
}

export function readRouteDraft(): CreateRouteInput {
  if (typeof window === "undefined") return emptyRouteDraft();

  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyRouteDraft();
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return emptyRouteDraft();
    const candidate = parsed as Record<string, unknown>;
    return {
      name: typeof candidate.name === "string" ? candidate.name : "",
      points: Array.isArray(candidate.points) ? candidate.points.filter(isRoutePoint) : [],
      isActive: typeof candidate.isActive === "boolean" ? candidate.isActive : true,
    };
  } catch {
    return emptyRouteDraft();
  }
}

export function writeRouteDraft(draft: CreateRouteInput): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // Storage may be unavailable in private browsing; the form still works in memory.
  }
}

export function clearRouteDraft(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage may be unavailable; nothing else depends on clearing it.
  }
}
