import { describe, expect, it, vi } from "vitest";
import { VehicleService } from "./vehicle.service";

function response(data: unknown) {
  return { ok: true, status: 200, headers: new Headers({ "content-type": "application/json" }), json: vi.fn().mockResolvedValue(data) } as unknown as Response;
}

describe("VehicleService", () => {
  it("fetches one vehicle by id", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(response({ id: "v1", plate: "ABC-1284" }));
    const service = new VehicleService({ baseUrl: "http://api.test", fetcher });

    await expect(service.getById("v1")).resolves.toEqual({ id: "v1", plate: "ABC-1284" });
    expect(fetcher).toHaveBeenCalledWith("http://api.test/vehicles/v1", expect.objectContaining({ method: "GET" }));
  });

  it("updates a vehicle with PATCH and backend DTO fields", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(response({ id: "v1" }));
    const service = new VehicleService({ baseUrl: "http://api.test", fetcher });

    await service.update("v1", { maxPassengers: 22 });

    expect(fetcher).toHaveBeenCalledWith("http://api.test/vehicles/v1", expect.objectContaining({ method: "PATCH", body: JSON.stringify({ maxPassengers: 22 }) }));
  });
});
