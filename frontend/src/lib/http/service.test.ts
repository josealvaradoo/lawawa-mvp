import { describe, expect, it, vi } from "vitest";
import { Service } from "./Service";

function jsonResponse(data: unknown) {
  return {
    ok: true,
    status: 200,
    headers: new Headers({ "content-type": "application/json" }),
    json: vi.fn().mockResolvedValue(data),
  } as unknown as Response;
}

describe("Service", () => {
  it("uses its model to build collection and item endpoints", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse([]));
    const service = new Service("drivers", { baseUrl: "http://api.test", fetcher });

    await service.list();
    await service.getById("abc123");

    expect(fetcher).toHaveBeenNthCalledWith(1, "http://api.test/drivers", expect.objectContaining({ method: "GET" }));
    expect(fetcher).toHaveBeenNthCalledWith(2, "http://api.test/drivers/abc123", expect.objectContaining({ method: "GET" }));
  });

  it("maps create, update and remove to POST, PATCH and DELETE", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse({ id: "abc123" }));
    const service = new Service("vehicles", { baseUrl: "http://api.test", fetcher });

    await service.create({ name: "Kangoo" });
    await service.update("abc123", { name: "Kangoo 2" });
    await service.remove("abc123");

    expect(fetcher).toHaveBeenNthCalledWith(1, "http://api.test/vehicles", expect.objectContaining({ method: "POST" }));
    expect(fetcher).toHaveBeenNthCalledWith(2, "http://api.test/vehicles/abc123", expect.objectContaining({ method: "PATCH" }));
    expect(fetcher).toHaveBeenNthCalledWith(3, "http://api.test/vehicles/abc123", expect.objectContaining({ method: "DELETE", body: undefined }));
  });
});
