import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { VehicleView } from "@/lib/vehicle/vehicle.type";
import { VehiclesView } from "./VehiclesView";

const query = vi.hoisted(() => ({
  data: [] as unknown[],
  isPending: false,
  isError: false,
  refetch: vi.fn(),
}));

vi.mock("@/hooks/vehicles/useVehicles", () => ({ useAllVehicles: () => query }));
vi.mock("next/navigation", () => ({ usePathname: () => "/vehicles" }));

const vehicles: VehicleView[] = [
  {
    id: "VEH-1284",
    name: "Kangoo 01",
    brand: "Renault",
    model: "Kangoo",
    plate: "ABC-1284",
    maxPassengers: 18,
    color: "Blanco perla",
    isActive: true,
  },
  {
    id: "VEH-2210",
    name: "Sprinter 02",
    brand: "Mercedes",
    model: "Sprinter",
    plate: "DEF-5678",
    maxPassengers: 22,
    color: "Gris plata",
    isActive: true,
  },
  {
    id: "VEH-3310",
    name: "Hiace 04",
    brand: "Toyota",
    model: "Hiace",
    plate: "GHI-9012",
    maxPassengers: 14,
    color: "Azul",
    isActive: false,
  },
];

function renderView() {
  return render(<VehiclesView />);
}

function table() {
  return screen.getByRole("table", { name: "Listado de vehículos" });
}

describe("VehiclesView", () => {
  beforeEach(() => {
    query.data = vehicles;
    query.isPending = false;
    query.isError = false;
    query.refetch.mockReset();
  });

  it("muestra el encabezado, los KPI y los enlaces de navegación en español", () => {
    renderView();

    expect(screen.getByRole("heading", { level: 1, name: "Vehículos" })).toBeInTheDocument();
    expect(screen.getByText("Vehículos registrados")).toBeInTheDocument();
    expect(screen.getByText("En operación")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Nuevo vehículo" })).toHaveAttribute("href", "/vehicles/new");
    expect(within(table()).getByText("ABC-1284")).toBeInTheDocument();
    expect(within(table()).getByRole("link", { name: "Ver detalle de Kangoo 01" })).toHaveAttribute(
      "href",
      "/vehicles/VEH-1284",
    );
  });

  it("busca por nombre o placa y filtra por estado operativo", async () => {
    const user = userEvent.setup();
    renderView();

    const search = screen.getByLabelText("Buscar vehículos");
    await user.type(search, "sprinter");
    expect(within(table()).getByText("Sprinter 02")).toBeInTheDocument();
    expect(within(table()).queryByText("Kangoo 01")).not.toBeInTheDocument();

    await user.clear(search);
    await user.type(search, "ABC-1284");
    expect(within(table()).getByText("Kangoo 01")).toBeInTheDocument();
    expect(within(table()).queryByText("Sprinter 02")).not.toBeInTheDocument();

    await user.clear(search);
    await user.selectOptions(screen.getByLabelText("Estado"), "inactive");
    expect(within(table()).getByText("Hiace 04")).toBeInTheDocument();
    expect(within(table()).queryByText("Kangoo 01")).not.toBeInTheDocument();
  });

  it("muestra un estado vacío cuando la búsqueda no coincide", async () => {
    const user = userEvent.setup();
    renderView();

    await user.type(screen.getByLabelText("Buscar vehículos"), "inexistente");

    expect(screen.getByText("Sin vehículos para mostrar")).toBeInTheDocument();
    expect(screen.getByText("Ajusta la búsqueda o el filtro para ver resultados de la flota.")).toBeInTheDocument();
  });

  it("muestra un mensaje breve mientras carga la flota", () => {
    query.isPending = true;
    renderView();

    expect(screen.getByRole("status")).toHaveTextContent("Cargando vehículos…");
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });

  it("muestra un mensaje breve cuando falla la carga de la flota", () => {
    query.isError = true;
    renderView();

    expect(screen.getByRole("alert")).toHaveTextContent("No se pudieron cargar los vehículos.");
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });

  it("permite reintentar la consulta cuando falla la carga de la flota", async () => {
    const user = userEvent.setup();
    query.isError = true;
    renderView();

    await user.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(query.refetch).toHaveBeenCalledOnce();
  });
});
