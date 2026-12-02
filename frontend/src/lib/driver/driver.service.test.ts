import { describe, expect, it, vi } from "vitest";
import { DriverService } from "./driver.service";

function response(data: unknown) {
  return { ok: true, status: 200, headers: new Headers({ "content-type": "application/json" }), json: vi.fn().mockResolvedValue(data) } as unknown as Response;
}

describe("DriverService", () => {
  it("lists drivers from /drivers", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(response([{ id: "1", firstName: "Elena" }]));
    const service = new DriverService({ baseUrl: "http://api.test", fetcher });

    await expect(service.list()).resolves.toEqual([{ id: "1", firstName: "Elena" }]);
    expect(fetcher).toHaveBeenCalledWith("http://api.test/drivers", expect.objectContaining({ method: "GET" }));
  });

  it("creates a driver with backend DTO fields and no isActive", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(response({ id: "1" }));
    const service = new DriverService({ baseUrl: "http://api.test", fetcher });

    await service.create({ firstName: "Elena", lastName: "Torres", birthdate: "1991-03-12", dni: "V-1", email: "e@x.com", phoneNumber: "+58 412" });

    const body = JSON.parse(String(vi.mocked(fetcher).mock.calls[0][1]?.body));
    expect(body).toEqual({ firstName: "Elena", lastName: "Torres", birthdate: "1991-03-12", dni: "V-1", email: "e@x.com", phoneNumber: "+58 412" });
  });
});
