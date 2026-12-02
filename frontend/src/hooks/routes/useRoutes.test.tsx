import { waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RouteService } from "@/lib/route/route.service";
import { renderHookWithQuery } from "@/lib/query-test-utils";
import { useAllRoutes, useRoute } from "./useRoutes";

afterEach(() => vi.restoreAllMocks());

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
});
