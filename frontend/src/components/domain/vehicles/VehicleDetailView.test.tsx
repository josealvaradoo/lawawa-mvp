import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { DriverView } from "@/lib/driver/driver.type";
import type { DutyView } from "@/lib/duty/duty.type";
import type { RouteView } from "@/lib/route/route.type";
import type { VehicleView } from "@/lib/vehicle/vehicle.type";
import { VehicleDetailView } from "./VehicleDetailView";

const mocks = vi.hoisted(() => ({
  vehicle: null as unknown,
  isPending: false,
  isError: false,
  duties: [] as unknown[],
  drivers: [] as unknown[],
  routes: [] as unknown[],
  useVehicle: vi.fn(),
}));

vi.mock("@/hooks/vehicles/useVehicles", () => ({ useVehicle: mocks.useVehicle }));
vi.mock("@/hooks/duties/useDuties", () => ({
  useAllDuties: () => ({ data: mocks.duties, isPending: false, isError: false }),
}));
vi.mock("@/hooks/drivers/useDrivers", () => ({
  useAllDrivers: () => ({ data: mocks.drivers, isPending: false, isError: false }),
}));
vi.mock("@/hooks/routes/useRoutes", () => ({
  useAllRoutes: () => ({ data: mocks.routes, isPending: false, isError: false }),
}));
vi.mock("next/navigation", () => ({ usePathname: () => "/vehicles/VEH-1284" }));

const vehicle: VehicleView = {
  id: "VEH-1284",
  name: "Kangoo 01",
  brand: "Renault",
  model: "Kangoo",
  plate: "ABC-1284",
  maxPassengers: 18,
  color: "Blanco perla",
  isActive: true,
};

const duty: DutyView = {
  id: "DT-8841",
  routeId: "RUT-1",
  vehicleId: "VEH-1284",
  driverId: "DRV-1042",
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

function renderDetail(id: string) {
  return render(<VehicleDetailView id={id} />);
}

describe("VehicleDetailView", () => {
  beforeEach(() => {
    mocks.useVehicle.mockImplementation(() => ({
      data: mocks.vehicle,
      isPending: mocks.isPending,
      isError: mocks.isError,
    }));
    mocks.vehicle = vehicle;
    mocks.isPending = false;
    mocks.isError = false;
    mocks.duties = [duty];
    mocks.drivers = [driver];
    mocks.routes = [route];
  });

  it("muestra placa, ficha técnica, documentación, turnos vinculados y capacidad", () => {
    renderDetail("VEH-1284");

    expect(screen.getByText("ABC-1284")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Kangoo 01" })).toBeInTheDocument();
    expect(screen.getByText("Renault Kangoo")).toBeInTheDocument();
    expect(screen.getByText("Blanco perla")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Documentación" })).toBeInTheDocument();
    expect(screen.getByText("DT-8841")).toBeInTheDocument();
    expect(screen.getByText("Ruta Norte — Planta Valencia")).toBeInTheDocument();
    expect(screen.getByText("Carlos Ramírez")).toBeInTheDocument();

    const capacity = screen.getByRole("progressbar", { name: "Capacidad máxima de ABC-1284" });
    expect(capacity).toHaveAttribute("aria-valuemax", "18");
    expect(capacity).toHaveAttribute("aria-valuenow", "18");
    expect(screen.getByText("18 pasajeros")).toBeInTheDocument();
  });

  it("ofrece una acción visible para editar el vehículo", () => {
    renderDetail("VEH-1284");

    expect(mocks.useVehicle).toHaveBeenCalledWith("VEH-1284");
    expect(screen.getByRole("link", { name: "Editar vehículo" })).toHaveAttribute("href", "/vehicles/VEH-1284/edit");
  });

  it("informa cuando el vehículo no existe", () => {
    mocks.vehicle = null;
    renderDetail("VEH-9999");

    expect(screen.getByRole("heading", { name: "Vehículo no encontrado" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Volver a vehículos" })).toHaveAttribute("href", "/vehicles");
  });

  it("muestra un mensaje breve mientras carga el vehículo", () => {
    mocks.isPending = true;
    renderDetail("VEH-1284");

    expect(screen.getByRole("status")).toHaveTextContent("Cargando vehículo…");
  });

  it("muestra un mensaje breve cuando falla la carga del vehículo", () => {
    mocks.isError = true;
    renderDetail("VEH-1284");

    expect(screen.getByRole("alert")).toHaveTextContent("No se pudo cargar el vehículo.");
  });

  it("presenta el estado del backend sin calcular estados operativos locales", () => {
    renderDetail("VEH-1284");

    expect(screen.queryByText("En ruta")).not.toBeInTheDocument();
    expect(screen.queryByText("Programado")).not.toBeInTheDocument();
    expect(screen.getAllByText("Activo").length).toBeGreaterThan(0);
  });
});
