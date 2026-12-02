import type { RoutePayload } from "@/lib/types";

export function emptyRouteDraft(): RoutePayload {
  return { name: "", points: [] };
}
