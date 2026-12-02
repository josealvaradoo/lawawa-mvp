import { describe, expect, it, vi } from "vitest";
import { DutyService } from "./duty.service";

function response(data: unknown, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: new Headers({ "content-type": "application/json" }),
    json: vi.fn().mockResolvedValue(data),
    text: vi.fn().mockResolvedValue(JSON.stringify(data)),
  } as unknown as Response;
}

describe("DutyService", () => {
  it("creates a duty with reference ids and explicit window", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(response({ id: "d1" }));
    const service = new DutyService({ baseUrl: "http://api.test", fetcher });
    const payload = { routeId: "r1", vehicleId: "v1", driverId: "d1", startAt: "2026-05-23T07:30:00.000Z", endAt: "2026-05-23T08:28:00.000Z" };

    await service.create(payload);

    expect(fetcher).toHaveBeenCalledWith("http://api.test/duties", expect.objectContaining({ method: "POST", body: JSON.stringify(payload) }));
  });

  it("surfaces backend overlap conflicts with status 409", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(response({ message: "Overlap" }, 409));
    const service = new DutyService({ baseUrl: "http://api.test", fetcher });

    await expect(service.create({ routeId: "r1", vehicleId: "v1", driverId: "d1", startAt: "a", endAt: "b" })).rejects.toMatchObject({ status: 409 });
  });
});
