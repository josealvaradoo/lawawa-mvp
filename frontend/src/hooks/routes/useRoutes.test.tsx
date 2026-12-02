import { act, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DirectionsService, type RouteDirectionsResult } from "@/lib/mapbox/directions.service";
import { renderHookWithQuery } from "@/lib/query-test-utils";
import { queryKeys } from "@/lib/query-keys";
import type { RoutePayload } from "@/lib/route/route.type";
import { RouteService } from "@/lib/route/route.service";
import { useAllRoutes, useCreateRoute, useRoute, useUpdateRoute } from "./useRoutes";

const points = [{ x: 10.35, y: -68.15 }, { x: 10.42, y: -68.05 }];
const payload: RoutePayload = { name: "Ruta Norte", points };
const directions: RouteDirectionsResult = {
  coordinates: [[-68.15, 10.35], [-68.05, 10.42]],
  distanceMeters: 1200,
  durationSeconds: 300,
};

beforeEach(() => {
  process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN = "pk.test-token";
});

afterEach(() => {
  vi.restoreAllMocks();
  process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN = "pk.test-token";
});

describe("route hooks", () => {
  it("useAllRoutes fetches through RouteService", async () => {
    const list = vi.spyOn(RouteService.prototype, "list").mockResolvedValue([{ id: "r1", name: "Ruta Norte" } as never]);

    const { result } = renderHookWithQuery(() => useAllRoutes());

    await waitFor(() => expect(result.current.data).toHaveLength(1));
    expect(list).toHaveBeenCalledOnce();
  });

  it("useRoute fetches one route by id", async () => {
    const getById = vi.spyOn(RouteService.prototype, "getById").mockResolvedValue({ id: "r1", points: [{ x: 1, y: 2 }] } as never);

    const { result } = renderHookWithQuery(() => useRoute("r1"));

    await waitFor(() => expect(result.current.data?.points).toHaveLength(1));
    expect(getById).toHaveBeenCalledWith("r1");
  });

  it("calculates directions for the saved points after creating a route", async () => {
    vi.spyOn(RouteService.prototype, "create").mockResolvedValue({ id: "r-new", ...payload, isActive: true });
    const calculate = vi.spyOn(DirectionsService.prototype, "route").mockResolvedValue(directions);
    const { result, client } = renderHookWithQuery(() => useCreateRoute());
    const prefetch = vi.spyOn(client, "prefetchQuery").mockImplementation(async ({ queryFn }) => {
      const calculateDirections = queryFn as (() => Promise<unknown>) | undefined;
      if (calculateDirections) await calculateDirections();
    });

    await act(async () => {
      await result.current.mutateAsync(payload);
    });

    expect(calculate).toHaveBeenCalledWith(points);
    expect(prefetch).toHaveBeenCalledWith({
      queryKey: queryKeys.routes.directions(points),
      queryFn: expect.any(Function),
      staleTime: 5 * 60 * 1000,
    });
  });

  it("recalculates directions after editing a route", async () => {
    vi.spyOn(RouteService.prototype, "update").mockResolvedValue({ id: "r1", ...payload, isActive: true });
    const calculate = vi.spyOn(DirectionsService.prototype, "route").mockResolvedValue(directions);
    const { result, client } = renderHookWithQuery(() => useUpdateRoute());
    const prefetch = vi.spyOn(client, "prefetchQuery").mockImplementation(async ({ queryFn }) => {
      const calculateDirections = queryFn as (() => Promise<unknown>) | undefined;
      if (calculateDirections) await calculateDirections();
    });

    await act(async () => {
      await result.current.mutateAsync({ id: "r1", payload: { name: "Ruta editada" } });
    });

    expect(calculate).toHaveBeenCalledWith(points);
    expect(prefetch).toHaveBeenCalledWith({
      queryKey: queryKeys.routes.directions(points),
      queryFn: expect.any(Function),
      staleTime: 5 * 60 * 1000,
    });
  });

  it("does not calculate directions without two points or a token", async () => {
    vi.spyOn(RouteService.prototype, "create").mockResolvedValue({ id: "r-new", name: "Ruta corta", points: [points[0]], isActive: true });
    const calculate = vi.spyOn(DirectionsService.prototype, "route").mockResolvedValue(directions);
    const { result, client } = renderHookWithQuery(() => useCreateRoute());
    const prefetch = vi.spyOn(client, "prefetchQuery").mockResolvedValue();

    await act(async () => {
      await result.current.mutateAsync({ name: "Ruta corta", points: [points[0]] });
    });

    expect(calculate).not.toHaveBeenCalled();
    expect(prefetch).not.toHaveBeenCalled();
  });
});
