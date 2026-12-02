import { waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { VehicleService } from "@/lib/vehicle/vehicle.service";
import { renderHookWithQuery } from "@/lib/query-test-utils";
import { useAllVehicles, useVehicle } from "./useVehicles";

afterEach(() => vi.restoreAllMocks());

describe("vehicle hooks", () => {
  it("useAllVehicles fetches through VehicleService", async () => {
    const list = vi.spyOn(VehicleService.prototype, "list").mockResolvedValue([{ id: "v1" } as never]);

    const { result } = renderHookWithQuery(() => useAllVehicles());

    await waitFor(() => expect(result.current.data).toHaveLength(1));
    expect(list).toHaveBeenCalledOnce();
  });

  it("useVehicle fetches one vehicle by id", async () => {
    const getById = vi.spyOn(VehicleService.prototype, "getById").mockResolvedValue({ id: "v1", plate: "ABC-1284" } as never);

    const { result } = renderHookWithQuery(() => useVehicle("v1"));

    await waitFor(() => expect(result.current.data?.plate).toBe("ABC-1284"));
    expect(getById).toHaveBeenCalledWith("v1");
  });
});
