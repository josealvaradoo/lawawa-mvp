import { waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DriverService } from "@/lib/driver/driver.service";
import { renderHookWithQuery } from "@/lib/query-test-utils";
import { useAllDrivers, useCreateDriver, useDriver } from "./useDrivers";

afterEach(() => vi.restoreAllMocks());

describe("driver hooks", () => {
  it("useAllDrivers fetches through DriverService", async () => {
    const list = vi.spyOn(DriverService.prototype, "list").mockResolvedValue([{ id: "d1", firstName: "Elena" } as never]);

    const { result } = renderHookWithQuery(() => useAllDrivers());

    await waitFor(() => expect(result.current.data).toHaveLength(1));
    expect(list).toHaveBeenCalledOnce();
  });

  it("useDriver fetches one driver by id", async () => {
    const getById = vi.spyOn(DriverService.prototype, "getById").mockResolvedValue({ id: "d1" } as never);

    const { result } = renderHookWithQuery(() => useDriver("d1"));

    await waitFor(() => expect(result.current.data?.id).toBe("d1"));
    expect(getById).toHaveBeenCalledWith("d1");
  });

  it("useCreateDriver delegates to the service and invalidates the list", async () => {
    const create = vi.spyOn(DriverService.prototype, "create").mockResolvedValue({ id: "d2" } as never);
    const { result, client } = renderHookWithQuery(() => useCreateDriver());
    const invalidate = vi.spyOn(client, "invalidateQueries");

    await result.current.mutateAsync({ firstName: "Elena", lastName: "Torres", birthdate: "1991-03-12", dni: "V-1", email: "e@x.com", phoneNumber: "+58 412" });

    expect(create).toHaveBeenCalledOnce();
    expect(invalidate).toHaveBeenCalledWith(expect.objectContaining({ queryKey: ["drivers"] }));
  });
});
