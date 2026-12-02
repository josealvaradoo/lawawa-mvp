import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { DutyView } from "@/lib/types";
import { RouteListView } from "./RouteListView";

const { useAllRoutes, useAllDuties } = vi.hoisted(() => ({ useAllRoutes: vi.fn(), useAllDuties: vi.fn() }));

vi.mock("@/hooks/routes/useRoutes", () => ({ useAllRoutes }));
vi.mock("@/hooks/duties/useDuties", () => ({ useAllDuties }));

const loaded = <T,>(data: T) => ({ data, isLoading: false, isError: false });

const routes = [
  { id: "r1", name: "Ruta Norte", points: [{ x: 10.35, y: -68.15 }], isActive: true },
  { id: "r2", name: "Ruta Sur", points: [], isActive: false },
];

const duties: DutyView[] = [
  { id: "d1", routeId: "r1", vehicleId: "v1", driverId: "p1", routeName: "Ruta Norte", vehicleName: "Kangoo 01", driverName: "Carlos Ramírez", startAt: "2026-05-23T08:00", endAt: "2026-05-23T09:00", isActive: true },
];

describe("RouteListView", () => {
  beforeEach(() => {
    useAllRoutes.mockReset();
    useAllDuties.mockReset();
    useAllRoutes.mockReturnValue(loaded(routes));
    useAllDuties.mockReturnValue(loaded(duties));
  });

  it("reads routes and duties from hooks", () => {
    render(<RouteListView />);

    expect(screen.getByRole("link", { name: "Ruta Norte" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ruta Sur" })).toBeInTheDocument();
    for (const link of screen.getAllByRole("link", { name: "+ Nueva ruta" })) {
      expect(link).toHaveAttribute("href", "/routes/new");
    }
    expect(useAllRoutes).toHaveBeenCalledOnce();
    expect(useAllDuties).toHaveBeenCalledOnce();
  });

  it("keeps filtering by name over hook data", () => {
    render(<RouteListView />);

    fireEvent.change(screen.getByLabelText("Buscar ruta"), { target: { value: "Sur" } });

    expect(screen.queryByRole("link", { name: "Ruta Norte" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ruta Sur" })).toBeInTheDocument();
  });

  it("shows Spanish feedback while loading and when the query fails", () => {
    useAllRoutes.mockReturnValue({ data: undefined, isLoading: true, isError: false });
    const loading = render(<RouteListView />);
    expect(screen.getByRole("status")).toHaveTextContent("Cargando rutas…");
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
    loading.unmount();

    useAllRoutes.mockReturnValue({ data: undefined, isLoading: false, isError: true });
    render(<RouteListView />);
    expect(screen.getByRole("alert")).toHaveTextContent("No se pudieron cargar las rutas.");
  });
});
