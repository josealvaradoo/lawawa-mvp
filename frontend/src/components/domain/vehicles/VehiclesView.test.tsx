import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppStateProvider } from "@/components/providers/AppStateProvider";
import { VehiclesView } from "./VehiclesView";

vi.mock("next/navigation", () => ({ usePathname: () => "/vehicles" }));

function renderView() {
  return render(
    <AppStateProvider>
      <VehiclesView />
    </AppStateProvider>,
  );
}

function table() {
  return screen.getByRole("table", { name: "Listado de vehículos" });
}

describe("VehiclesView", () => {
  beforeEach(() => {
    vi.clearAllMocks();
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
});
