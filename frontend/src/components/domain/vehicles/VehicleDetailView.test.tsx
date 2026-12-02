import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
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
  refetch: vi.fn(),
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
vi.mock("./Vehicle3DPreview", () => ({
  Vehicle3DPreview: ({ plate }: { plate: string }) => (
    <div>
      <h3>Vista 3D</h3>
      <div role="img" aria-label={`Vista 3D del vehículo ${plate}`} />
    </div>
  ),
}));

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

function renderDetail(id: string) {
  return render(<VehicleDetailView id={id} />);
}

describe("VehicleDetailView", () => {
  beforeEach(() => {
    mocks.useVehicle.mockImplementation(() => ({
      data: mocks.vehicle,
      isPending: mocks.isPending,
      isError: mocks.isError,
      refetch: mocks.refetch,
    }));
    mocks.vehicle = vehicle;
    mocks.isPending = false;
    mocks.isError = false;
    mocks.duties = [duty];
    mocks.drivers = [driver];
    mocks.routes = [route];
    mocks.refetch.mockReset();
  });

  it("muestra placa, ficha técnica, documentación, turnos vinculados y capacidad", () => {
    renderDetail("VEH-1284");

    expect(screen.getByText("ABC-1284")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Kangoo 01" })).toBeInTheDocument();
    expect(screen.getByText("Renault Kangoo")).toBeInTheDocument();
    expect(screen.getByText("Blanco perla")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Documentación" })).toBeInTheDocument();
    expect(screen.getByText("39014")).toBeInTheDocument();
    expect(screen.queryByText("507f1f77bcf86cd799439014")).not.toBeInTheDocument();
    expect(screen.getByText("Ruta Norte — Planta Valencia")).toBeInTheDocument();
    expect(screen.getByText("Carlos Ramírez")).toBeInTheDocument();

    const capacity = screen.getByRole("progressbar", { name: "Capacidad máxima de ABC-1284" });
    expect(capacity).toHaveAttribute("aria-valuemax", "18");
    expect(capacity).toHaveAttribute("aria-valuenow", "18");
    expect(screen.getByText("18 pasajeros")).toBeInTheDocument();
  });

  it("muestra la vista 3D después de la tarjeta de capacidad en la columna derecha", () => {
    renderDetail("VEH-1284");

    const preview = screen.getByRole("heading", { name: "Vista 3D" });
    const capacity = screen.getByRole("heading", { name: "Capacidad" });
    expect(capacity.compareDocumentPosition(preview) & Node.DOCUMENT_POSITION_FOLLOWING).toBeGreaterThan(0);
    expect(screen.getByRole("img", { name: "Vista 3D del vehículo ABC-1284" })).toBeInTheDocument();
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

  it("permite reintentar la consulta del detalle cuando falla", async () => {
    const user = userEvent.setup();
    mocks.isError = true;
    renderDetail("VEH-1284");

    await user.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(mocks.refetch).toHaveBeenCalledOnce();
  });

  it("presenta el estado del backend sin calcular estados operativos locales", () => {
    renderDetail("VEH-1284");

    expect(screen.queryByText("En ruta")).not.toBeInTheDocument();
    expect(screen.queryByText("Programado")).not.toBeInTheDocument();
    expect(screen.getAllByText("Activo").length).toBeGreaterThan(0);
  });
});
