import type { RoutePointPayload } from "./types";

export const queryKeys = {
  drivers: {
    all: ["drivers"] as const,
    detail: (id: string) => ["drivers", id] as const,
  },
  vehicles: {
    all: ["vehicles"] as const,
    detail: (id: string) => ["vehicles", id] as const,
  },
  routes: {
    all: ["routes"] as const,
    detail: (id: string) => ["routes", id] as const,
    directions: (points: RoutePointPayload[]) =>
      ["routes", "directions", points.map(({ x, y }) => [x, y])] as const,
  },
  duties: {
    all: ["duties"] as const,
    detail: (id: string) => ["duties", id] as const,
  },
} as const;
