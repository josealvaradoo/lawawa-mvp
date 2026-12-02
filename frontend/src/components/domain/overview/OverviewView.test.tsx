import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { DriverView } from "@/lib/driver/driver.type";
import type { DutyView } from "@/lib/duty/duty.type";
import type { RouteView } from "@/lib/route/route.type";
import type { VehicleView } from "@/lib/vehicle/vehicle.type";
import { OverviewView } from "./OverviewView";

const dutyId = "507f1f77bcf86cd799439014";

const duty: DutyView = {
  id: dutyId,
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

const driver: DriverView = {
  id: "d1", firstName: "Carlos", lastName: "Ramírez", birthdate: "1990-01-01",
  dni: "V-1", email: "carlos@test.com", phoneNumber: "+58 412", avatar: "", isActive: true,
};
const route: RouteView = { id: "r1", name: "Ruta Norte", points: [{ x: 1, y: 2 }], isActive: true };
const vehicle: VehicleView = {
  id: "v1", name: "Kangoo 01", brand: "Renault", model: "Kangoo", plate: "ABC-1284",
  maxPassengers: 18, color: "Blanco", isActive: true,
};

const mocks = vi.hoisted(() => ({
  dutiesRefetch: vi.fn(),
  state: {
    duties: { data: [] as DutyView[], isPending: false, isError: false, refetch: vi.fn() },
    drivers: { data: [] as DriverView[], isPending: false, isError: false, refetch: vi.fn() },
    routes: { data: [] as RouteView[], isPending: false, isError: false, refetch: vi.fn() },
    vehicles: { data: [] as VehicleView[], isPending: false, isError: false, refetch: vi.fn() },
  },
}));

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));
vi.mock("@/hooks/duties/useDuties", () => ({ useAllDuties: () => mocks.state.duties }));
vi.mock("@/hooks/drivers/useDrivers", () => ({ useAllDrivers: () => mocks.state.drivers }));
vi.mock("@/hooks/routes/useRoutes", () => ({ useAllRoutes: () => mocks.state.routes }));
vi.mock("@/hooks/vehicles/useVehicles", () => ({ useAllVehicles: () => mocks.state.vehicles }));

beforeEach(() => {
  vi.clearAllMocks();
  mocks.state.duties = { data: [duty], isPending: false, isError: false, refetch: mocks.dutiesRefetch };
  mocks.state.drivers = { data: [driver], isPending: false, isError: false, refetch: vi.fn() };
  mocks.state.routes = { data: [route], isPending: false, isError: false, refetch: vi.fn() };
  mocks.state.vehicles = { data: [vehicle], isPending: false, isError: false, refetch: vi.fn() };
});

describe("OverviewView", () => {
  it("shows only the last 5 characters of the duty id", () => {
    render(<OverviewView />);

    expect(screen.getByText("39014")).toBeInTheDocument();
    expect(screen.queryByText(dutyId)).not.toBeInTheDocument();
  });

  it("announces loading and hides the dashboard until data arrives", () => {
    mocks.state.duties = { data: [], isPending: true, isError: false, refetch: vi.fn() };

    render(<OverviewView />);

    expect(screen.getByRole("status")).toHaveTextContent("Cargando datos del resumen…");
    expect(screen.queryByText("Turnos registrados")).not.toBeInTheDocument();
  });

  it("announces fetch failures and retries the failed query", async () => {
    mocks.state.duties = { data: [], isPending: false, isError: true, refetch: mocks.dutiesRefetch };

    render(<OverviewView />);

    expect(screen.getByRole("alert")).toHaveTextContent("No se pudieron cargar los datos del resumen.");
    await userEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(mocks.dutiesRefetch).toHaveBeenCalledOnce();
  });

  it("offers a creation path when there are no duties", () => {
    mocks.state.duties = { data: [], isPending: false, isError: false, refetch: vi.fn() };

    render(<OverviewView />);

    expect(screen.getByText("Todavía no hay turnos programados")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Crear primer turno" })).toHaveAttribute("href", "/duties/new");
  });
});
