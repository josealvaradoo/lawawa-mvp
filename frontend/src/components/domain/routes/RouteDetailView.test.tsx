import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { DriverView, DutyView, VehicleView } from "@/lib/types";
import { RouteDetailView } from "./RouteDetailView";

const { useRoute, useAllDuties, useAllDrivers, useAllVehicles } = vi.hoisted(() => ({
  useRoute: vi.fn(),
  useAllDuties: vi.fn(),
  useAllDrivers: vi.fn(),
  useAllVehicles: vi.fn(),
}));

vi.mock("@/hooks/routes/useRoutes", () => ({ useRoute }));
vi.mock("@/hooks/duties/useDuties", () => ({ useAllDuties }));
vi.mock("@/hooks/drivers/useDrivers", () => ({ useAllDrivers }));
vi.mock("@/hooks/vehicles/useVehicles", () => ({ useAllVehicles }));
vi.mock("./RouteMap", () => ({
  RouteMap: ({ points, routeName }: { points: unknown[]; routeName: string }) => (
    <div
      aria-label={`Mapa de la ruta ${routeName} con ${points.length} ${points.length === 1 ? "parada" : "paradas"}`}
      role="img"
    />
  ),
}));
vi.mock("@/hooks/routes/useRouteDirections", () => ({
  useRouteDirections: () => ({ data: undefined, isFetching: false, isError: false }),
}));

const loaded = <T,>(data: T) => ({ data, isLoading: false, isError: false });

const route = { id: "r1", name: "Ruta Norte", points: [{ x: 10.35, y: -68.15 }], isActive: true };
const drivers: DriverView[] = [{
  id: "p1", firstName: "Elena", lastName: "Torres", birthdate: "1991-03-12", dni: "V-1",
  email: "elena@empresa.com", phoneNumber: "+584121112233", isActive: true,
}];
const vehicles: VehicleView[] = [{
  id: "v1", name: "Kangoo 07", brand: "Renault", model: "Kangoo", plate: "ABC-9001",
  maxPassengers: 22, color: "Blanco", isActive: true,
}];
const duties: DutyView[] = [{
  id: "d1", routeId: "r1", vehicleId: "v1", driverId: "p1",
  routeName: "Ruta Norte", vehicleName: "Kangoo 01", driverName: "Carlos Ramírez",
  startAt: "2026-05-23T08:00", endAt: "2026-05-23T09:00", isActive: true,
}];

describe("RouteDetailView", () => {
  beforeEach(() => {
    useRoute.mockReset();
    useAllDuties.mockReset();
    useAllDrivers.mockReset();
    useAllVehicles.mockReset();
    useRoute.mockReturnValue(loaded(route));
    useAllDuties.mockReturnValue(loaded(duties));
    useAllDrivers.mockReturnValue(loaded(drivers));
    useAllVehicles.mockReturnValue(loaded(vehicles));
  });

  it("reads the requested route through useRoute", () => {
    render(<RouteDetailView routeId="r1" />);

    expect(useRoute).toHaveBeenCalledWith("r1");
    expect(screen.getByRole("heading", { name: "Ruta Norte" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Editar ruta" })).toHaveAttribute("href", "/routes/r1/edit");
    expect(screen.getByText("Elena Torres")).toBeInTheDocument();
    expect(screen.getByText("Renault Kangoo")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Mapa de la ruta Ruta Norte con 1 parada" })).toBeInTheDocument();
  });

  it("shows Spanish feedback while loading, on error and when the route is missing", () => {
    useRoute.mockReturnValue({ data: undefined, isLoading: true, isError: false });
    const loading = render(<RouteDetailView routeId="r1" />);
    expect(screen.getByRole("status")).toHaveTextContent("Cargando ruta…");
    loading.unmount();

    useRoute.mockReturnValue({ data: undefined, isLoading: false, isError: true });
    const failed = render(<RouteDetailView routeId="r1" />);
    expect(screen.getByRole("alert")).toHaveTextContent("No se pudo cargar la ruta.");
    failed.unmount();

    useRoute.mockReturnValue(loaded(undefined));
    render(<RouteDetailView routeId="r1" />);
    expect(screen.getByText("Ruta no encontrada")).toBeInTheDocument();
  });
});
