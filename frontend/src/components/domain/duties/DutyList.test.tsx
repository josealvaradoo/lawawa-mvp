import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { DutyView } from "@/lib/duty/duty.type";
import { DutyList } from "./DutyList";

const mocks = vi.hoisted(() => ({
  refetch: vi.fn(),
  query: { data: [] as DutyView[], isPending: false, isError: false, refetch: vi.fn() },
}));

vi.mock("next/navigation", () => ({ usePathname: () => "/duties" }));
vi.mock("@/hooks/duties/useDuties", () => ({ useAllDuties: () => mocks.query }));

const duty: DutyView = {
  id: "507f1f77bcf86cd799439014",
  routeId: "r1",
  vehicleId: "v1",
  driverId: "d1",
  routeName: "Ruta Norte",
  vehicleName: "Kangoo 01",
  driverName: "Carlos Ramírez",
  startAt: "2026-05-23T07:30:00.000Z",
  endAt: "2026-05-23T08:28:00.000Z",
  isActive: true,
};

beforeEach(() => {
  vi.clearAllMocks();
  mocks.query = { data: [duty], isPending: false, isError: false, refetch: mocks.refetch };
});

describe("DutyList", () => {
  it("announces loading through a status region", () => {
    mocks.query = { data: [], isPending: true, isError: false, refetch: mocks.refetch };

    render(<DutyList />);

    expect(screen.getByRole("status")).toHaveTextContent("Cargando turnos…");
  });

  it("announces fetch errors and retries the query", async () => {
    mocks.query = { data: [], isPending: false, isError: true, refetch: mocks.refetch };

    render(<DutyList />);

    expect(screen.getByRole("alert")).toHaveTextContent("No se pudieron cargar los turnos.");
    await userEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(mocks.refetch).toHaveBeenCalledOnce();
  });
});
