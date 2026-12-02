import { waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DutyService } from "@/lib/duty/duty.service";
import { HttpError } from "@/lib/http";
import { renderHookWithQuery } from "@/lib/query-test-utils";
import { useAllDuties, useCreateDuty, useDuty } from "./useDuties";

afterEach(() => vi.restoreAllMocks());

describe("duty hooks", () => {
  it("useAllDuties fetches through DutyService", async () => {
    const list = vi.spyOn(DutyService.prototype, "list").mockResolvedValue([{ id: "d1" } as never]);

    const { result } = renderHookWithQuery(() => useAllDuties());

    await waitFor(() => expect(result.current.data).toHaveLength(1));
    expect(list).toHaveBeenCalledOnce();
  });

  it("useDuty fetches one duty by id", async () => {
    const getById = vi.spyOn(DutyService.prototype, "getById").mockResolvedValue({ id: "d1" } as never);

    const { result } = renderHookWithQuery(() => useDuty("d1"));

    await waitFor(() => expect(result.current.data?.id).toBe("d1"));
    expect(getById).toHaveBeenCalledWith("d1");
  });

  it("useCreateDuty surfaces backend overlap conflicts", async () => {
    vi.spyOn(DutyService.prototype, "create").mockRejectedValue(new HttpError(409, "Overlap", "http://api.test/duties"));
    const { result } = renderHookWithQuery(() => useCreateDuty());

    await expect(result.current.mutateAsync({ routeId: "r", vehicleId: "v", driverId: "d", startAt: "a", endAt: "b" })).rejects.toMatchObject({ status: 409 });
  });
});
