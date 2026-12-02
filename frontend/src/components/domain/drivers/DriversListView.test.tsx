import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { AppStateProvider } from "@/components/providers/AppStateProvider";
import { DriversListView } from "./DriversListView";

function renderListView() {
  return render(
    <AppStateProvider>
      <DriversListView />
    </AppStateProvider>,
  );
}

describe("DriversListView", () => {
  it("muestra el listado en español con KPIs, tabla, estados y accesos", () => {
    renderListView();

    expect(screen.getByRole("heading", { level: 1, name: "Conductores" })).toBeInTheDocument();
    expect(screen.getByText("Total de conductores")).toBeInTheDocument();
    expect(screen.getByText("Conductores activos")).toBeInTheDocument();

    const table = screen.getByRole("table", { name: "Conductores registrados" });
    expect(within(table).getByRole("columnheader", { name: "Vehículo asignado" })).toBeInTheDocument();
    expect(within(table).getByRole("img", { name: "Carlos Ramírez" })).toBeInTheDocument();
    expect(within(table).getByText("+58 412 884 2190")).toBeInTheDocument();
    expect(within(table).getAllByText("Verificada")).toHaveLength(5);
    expect(within(table).getAllByText("Suspendida")).toHaveLength(1);

    expect(screen.getByRole("link", { name: "Nuevo conductor" })).toHaveAttribute("href", "/drivers/new");
    const detailLinks = screen.getAllByRole("link", { name: /^Ver detalle/ });
    expect(detailLinks).toHaveLength(6);
    expect(detailLinks[0]).toHaveAttribute("href", "/drivers/DRV-1042");
  });

  it("filtra los conductores por texto y por estado", async () => {
    const user = userEvent.setup();
    renderListView();

    await user.type(screen.getByRole("searchbox", { name: "Buscar conductor" }), "María");

    expect(screen.getByRole("row", { name: /María González/ })).toBeInTheDocument();
    expect(screen.queryByRole("row", { name: /Carlos Ramírez/ })).not.toBeInTheDocument();

    await user.clear(screen.getByRole("searchbox", { name: "Buscar conductor" }));
    await user.selectOptions(screen.getByRole("combobox", { name: "Filtrar por estado" }), "inactive");

    expect(screen.getByRole("row", { name: /Andrea Pérez/ })).toBeInTheDocument();
    expect(screen.queryByRole("row", { name: /Carlos Ramírez/ })).not.toBeInTheDocument();
  });

  it("muestra un estado vacío cuando la búsqueda no coincide", async () => {
    const user = userEvent.setup();
    renderListView();

    await user.type(screen.getByRole("searchbox", { name: "Buscar conductor" }), "inexistente");

    expect(screen.getByText("No hay conductores que coincidan con la búsqueda.")).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });
});
