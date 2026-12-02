import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { DutyView } from "@/lib/duty/duty.type";
import { DutyDetail } from "./DutyDetail";

const mocks = vi.hoisted(() => ({
  useDuty: vi.fn(),
  usePathname: vi.fn(),
}));

vi.mock("@/hooks/duties/useDuties", () => ({ useDuty: mocks.useDuty }));
vi.mock("next/navigation", () => ({
  usePathname: mocks.usePathname,
  useRouter: () => ({ push: vi.fn() }),
}));

const duty: DutyView = {
  id: "d7",
  routeId: "507f1f77bcf86cd799439013",
  vehicleId: "507f1f77bcf86cd799439012",
  driverId: "507f1f77bcf86cd799439011",
  routeName: "Ruta Norte",
  vehicleName: "Kangoo 01",
  driverName: "Carlos Ramírez",
  startAt: "2026-05-23T08:00:00.000Z",
  endAt: "2026-05-23T10:00:00.000Z",
  isActive: true,
};

function mockDetail(data: DutyView | undefined = duty) {
  mocks.useDuty.mockReturnValue({ data, isPending: false, isError: false });
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.usePathname.mockReturnValue("/duties/d7");
  mockDetail();
});

describe("DutyDetail", () => {
  it("muestra un enlace visible a la edición del turno", () => {
    render(<DutyDetail id={duty.id} />);

    expect(mocks.useDuty).toHaveBeenCalledWith(duty.id);
    expect(screen.getByRole("link", { name: "Editar turno" })).toHaveAttribute("href", "/duties/d7/edit");
    expect(screen.getByRole("link", { name: "Volver a turnos" })).toHaveAttribute("href", "/duties");
  });

  it("muestra nombres de ruta, conductor y vehículo en lugar de identificadores", () => {
    render(<DutyDetail id={duty.id} />);

    expect(screen.getByText("Ruta Norte")).toBeInTheDocument();
    expect(screen.getByText("Carlos Ramírez")).toBeInTheDocument();
    expect(screen.getByText("Kangoo 01")).toBeInTheDocument();
    expect(screen.queryByText(duty.routeId)).not.toBeInTheDocument();
    expect(screen.queryByText(duty.driverId)).not.toBeInTheDocument();
    expect(screen.queryByText(duty.vehicleId)).not.toBeInTheDocument();
  });

  it("no muestra la acción de edición cuando el turno no existe", () => {
    mocks.useDuty.mockReturnValue({ data: undefined, isPending: false, isError: false });
    render(<DutyDetail id="missing" />);

    expect(screen.queryByRole("link", { name: "Editar turno" })).not.toBeInTheDocument();
  });
});
