import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { DriverView } from "@/lib/driver/driver.type";
import { DriversListView } from "./DriversListView";

const {
  useAllDrivers,
  listRefetch,
} = vi.hoisted(() => ({
  useAllDrivers: vi.fn(),
  listRefetch: vi.fn(),
}));
vi.mock("@/hooks/drivers/useDrivers", () => ({ useAllDrivers }));

const drivers: DriverView[] = [
  { id: "DRV-1042", firstName: "Carlos", lastName: "Ramírez", birthdate: "1990-06-14", dni: "V-12845936", email: "carlos.ramirez@wawa.com", phoneNumber: "+58 412 884 2190", avatar: "", isActive: true },
  { id: "DRV-1088", firstName: "María", lastName: "González", birthdate: "1988-02-21", dni: "V-20481935", email: "maria.gonzalez@wawa.com", phoneNumber: "+57 300 776 4410", avatar: "", isActive: true },
  { id: "DRV-1103", firstName: "Luis", lastName: "Fernández", birthdate: "1992-11-03", dni: "V-30991522", email: "luis.fernandez@wawa.com", phoneNumber: "+502 5512 9081", avatar: "", isActive: true },
  { id: "DRV-1127", firstName: "Andrea", lastName: "Pérez", birthdate: "1995-04-17", dni: "V-11882304", email: "andrea.perez@wawa.com", phoneNumber: "+58 424 118 3302", avatar: "", isActive: false },
  { id: "DRV-1140", firstName: "Jorge", lastName: "Rodríguez", birthdate: "1986-09-09", dni: "V-27660418", email: "jorge.rodriguez@wawa.com", phoneNumber: "+57 315 662 7740", avatar: "", isActive: true },
  { id: "DRV-1162", firstName: "Sofía", lastName: "Martínez", birthdate: "1993-01-28", dni: "V-19337721", email: "sofia.martinez@wawa.com", phoneNumber: "+58 416 220 9184", avatar: "", isActive: true },
];

function mockList(result: Record<string, unknown> = {}) {
  useAllDrivers.mockReturnValue({
    data: drivers,
    isPending: false,
    isError: false,
    refetch: listRefetch,
    ...result,
  });
}

function renderListView() {
  return render(<DriversListView />);
}

describe("DriversListView", () => {
  beforeEach(() => vi.clearAllMocks());

  it("muestra el listado del hook en español con KPIs, tabla, estados del backend y accesos", () => {
    mockList();
    renderListView();

    expect(useAllDrivers).toHaveBeenCalledOnce();
    expect(screen.getByRole("heading", { level: 1, name: "Conductores" })).toBeInTheDocument();
    expect(screen.getByText("Total de conductores")).toBeInTheDocument();
    expect(screen.getByText("Conductores activos")).toBeInTheDocument();
    expect(screen.getByText("Conductores inactivos")).toBeInTheDocument();

    const table = screen.getByRole("table", { name: "Conductores registrados" });
    expect(within(table).getByRole("columnheader", { name: "Cédula / licencia" })).toBeInTheDocument();
    expect(within(table).getByRole("img", { name: "Carlos Ramírez" })).toBeInTheDocument();
    expect(within(table).getByText("+58 412 884 2190")).toBeInTheDocument();
    expect(within(table).getAllByText("Activo")).toHaveLength(5);
    expect(within(table).getAllByText("Inactivo")).toHaveLength(1);
    expect(screen.queryByText("Verificada")).not.toBeInTheDocument();
    expect(screen.queryByText("Suspendida")).not.toBeInTheDocument();

    expect(screen.getByRole("link", { name: "Nuevo conductor" })).toHaveAttribute("href", "/drivers/new");
    const detailLinks = screen.getAllByRole("link", { name: /^Ver detalle/ });
    expect(detailLinks).toHaveLength(6);
    expect(detailLinks[0]).toHaveAttribute("href", "/drivers/DRV-1042");
  });

  it("filtra los conductores por texto y por estado del backend", async () => {
    const user = userEvent.setup();
    mockList();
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
    mockList();
    renderListView();

    await user.type(screen.getByRole("searchbox", { name: "Buscar conductor" }), "inexistente");

    expect(screen.getByText("No hay conductores que coincidan con la búsqueda.")).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });

  it("distingue el estado vacío de una flota sin conductores", () => {
    mockList({ data: [] });
    renderListView();

    expect(screen.getByText("Todavía no hay conductores registrados en la flota.")).toBeInTheDocument();
    expect(screen.queryByText("No hay conductores que coincidan con la búsqueda.")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Registrar conductor" })).toHaveAttribute("href", "/drivers/new");
  });

  it("muestra un estado de carga accesible y reintenta con refetch", async () => {
    const user = userEvent.setup();
    mockList({ data: undefined, isPending: true });
    renderListView();

    const banner = screen.getByRole("status");
    expect(banner).toHaveTextContent("Cargando conductores…");
    expect(banner).toHaveAttribute("aria-live", "polite");
    expect(banner).toHaveAttribute("aria-busy", "true");
    await user.click(within(banner).getByRole("button", { name: "Reintentar" }));
    expect(listRefetch).toHaveBeenCalledOnce();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });

  it("muestra un estado de error accesible y reintenta con refetch", async () => {
    const user = userEvent.setup();
    mockList({ data: undefined, isError: true });
    renderListView();

    const banner = screen.getByRole("alert");
    expect(banner).toHaveTextContent("No se pudieron cargar los conductores.");
    expect(banner).toHaveAttribute("aria-live", "assertive");
    await user.click(within(banner).getByRole("button", { name: "Reintentar" }));
    expect(listRefetch).toHaveBeenCalledOnce();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });
});
