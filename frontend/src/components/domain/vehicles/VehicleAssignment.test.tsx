import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { DriverView } from "@/lib/driver/driver.type";
import type { DutyView } from "@/lib/duty/duty.type";
import type { RouteView } from "@/lib/route/route.type";
import { VehicleAssignment } from "./VehicleAssignment";

const mocks = vi.hoisted(() => ({
  duties: { data: [] as unknown[], isPending: false, isError: false, refetch: vi.fn() },
  drivers: { data: [] as unknown[], isPending: false, isError: false, refetch: vi.fn() },
  routes: { data: [] as unknown[], isPending: false, isError: false, refetch: vi.fn() },
}));

vi.mock("@/hooks/duties/useDuties", () => ({ useAllDuties: () => mocks.duties }));
vi.mock("@/hooks/drivers/useDrivers", () => ({ useAllDrivers: () => mocks.drivers }));
vi.mock("@/hooks/routes/useRoutes", () => ({ useAllRoutes: () => mocks.routes }));

const duty: DutyView = {
  id: "507f1f77bcf86cd799439014",
  routeId: "RUT-1",
  vehicleId: "VEH-1284",
  driverId: "DRV-1042",
  routeName: "Ruta Norte",
  vehicleName: "Kangoo 01",
  driverName: "Carlos Ramírez",
  startAt: "2026-05-23T07:00:00",
  endAt: "2026-05-23T15:00:00",
  isActive: true,
};

const driver: DriverView = {
  id: "DRV-1042",
  firstName: "Carlos",
  lastName: "Ramírez",
  birthdate: "1990-01-01",
  dni: "V-12345678",
  email: "carlos@empresa.com",
  phoneNumber: "+58 412 884 2190",
  isActive: true,
};

const route: RouteView = {
  id: "RUT-1",
  name: "Ruta Norte — Planta Valencia",
  points: [{ x: 10, y: 20 }],
  isActive: true,
};

function resetQuery(
  query: { data: unknown[]; isPending: boolean; isError: boolean; refetch: ReturnType<typeof vi.fn> },
  data: unknown[] = [],
) {
  query.data = data;
  query.isPending = false;
  query.isError = false;
  query.refetch.mockReset();
}

describe("VehicleAssignment", () => {
  beforeEach(() => {
    resetQuery(mocks.duties, [duty]);
    resetQuery(mocks.drivers, [driver]);
    resetQuery(mocks.routes, [route]);
  });

  it("anuncia la carga de los turnos vinculados en un estado accesible", () => {
    mocks.duties.isPending = true;
    render(<VehicleAssignment vehicleId="VEH-1284" />);

    expect(screen.getByRole("status")).toHaveTextContent("Cargando turnos vinculados…");
    expect(screen.queryByRole("button", { name: "Reintentar" })).not.toBeInTheDocument();
  });

  it("permite reintentar la consulta que falló al cargar turnos vinculados", async () => {
    const user = userEvent.setup();
    mocks.drivers.isError = true;
    render(<VehicleAssignment vehicleId="VEH-1284" />);

    expect(screen.getByRole("alert")).toHaveTextContent("No se pudieron cargar los turnos vinculados.");
    await user.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(mocks.drivers.refetch).toHaveBeenCalledOnce();
    expect(mocks.duties.refetch).not.toHaveBeenCalled();
    expect(mocks.routes.refetch).not.toHaveBeenCalled();
  });

  it("conserva el estado vacío cuando el vehículo no tiene turnos", () => {
    resetQuery(mocks.duties);
    render(<VehicleAssignment vehicleId="VEH-1284" />);

    expect(screen.getByText("Este vehículo no tiene turnos vinculados en el registro de turnos.")).toBeInTheDocument();
  });
});
