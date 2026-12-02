import { describe, expect, it, vi } from "vitest";
import { RouteService } from "./route.service";

function response(data: unknown) {
  return { ok: true, status: 200, headers: new Headers({ "content-type": "application/json" }), json: vi.fn().mockResolvedValue(data) } as unknown as Response;
}

describe("RouteService", () => {
  it("creates a route with ordered x/y points", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(response({ id: "r1" }));
    const service = new RouteService({ baseUrl: "http://api.test", fetcher });

    await service.create({ name: "Ruta Norte", points: [{ x: 10.319, y: -67.029 }] });

    expect(fetcher).toHaveBeenCalledWith("http://api.test/routes", expect.objectContaining({
      method: "POST",
      body: JSON.stringify({ name: "Ruta Norte", points: [{ x: 10.319, y: -67.029 }] }),
    }));
  });

  it("replaces the full point list through PATCH", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(response({ id: "r1" }));
    const service = new RouteService({ baseUrl: "http://api.test", fetcher });

    await service.update("r1", { points: [{ x: 1, y: 2 }, { x: 3, y: 4 }] });

    expect(fetcher).toHaveBeenCalledWith("http://api.test/routes/r1", expect.objectContaining({ method: "PATCH" }));
  });
});
