import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { DriverView } from "@/lib/driver/driver.type";
import { DriverDetailView } from "./DriverDetailView";

const { useDriver } = vi.hoisted(() => ({ useDriver: vi.fn() }));
vi.mock("@/hooks/drivers/useDrivers", () => ({ useDriver }));

const driver: DriverView = {
  id: "DRV-1042",
  firstName: "Carlos",
  lastName: "Ramírez",
  birthdate: "1990-06-14",
  dni: "V-12845936",
  email: "carlos.ramirez@wawa.com",
  phoneNumber: "+58 412 884 2190",
  avatar: "",
  isActive: true,
};

function mockDetail(result: Record<string, unknown> = {}) {
  useDriver.mockReturnValue({ data: driver, isPending: false, isError: false, ...result });
}

function renderDetail(driverId = "DRV-1042") {
  return render(<DriverDetailView driverId={driverId} />);
}

describe("DriverDetailView", () => {
  beforeEach(() => vi.clearAllMocks());

  it("muestra la ficha del hook, claves de esquema y el estado del backend", () => {
    mockDetail();
    renderDetail();

    expect(useDriver).toHaveBeenCalledWith("DRV-1042");
    expect(screen.getByRole("heading", { level: 1, name: "Carlos Ramírez" })).toBeInTheDocument();
    expect(screen.getByText("firstName")).toBeInTheDocument();
    expect(screen.getByText("licenseNumber")).toBeInTheDocument();
    expect(screen.getByText("licenseStatus")).toBeInTheDocument();
    expect(screen.getAllByText("V-12845936")).toHaveLength(2);
    expect(screen.getAllByText("carlos.ramirez@wawa.com")).toHaveLength(2);
    expect(screen.getAllByText("Activo").length).toBeGreaterThan(0);
    expect(screen.queryByText("Verificada")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Volver a conductores/ })).toHaveAttribute("href", "/drivers");
  });

  it("ofrece una acción visible para editar el conductor", () => {
    mockDetail();
    renderDetail("DRV-1042");

    expect(screen.getByRole("link", { name: "Editar conductor" })).toHaveAttribute(
      "href",
      "/drivers/DRV-1042/edit",
    );
  });

  it("muestra un estado vacío cuando el conductor no existe", () => {
    mockDetail({ data: undefined });
    renderDetail("DRV-9999");

    expect(useDriver).toHaveBeenCalledWith("DRV-9999");
    expect(screen.getByRole("heading", { level: 1, name: "Conductor no encontrado" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Volver a conductores" })).toHaveAttribute("href", "/drivers");
  });

  it("muestra un mensaje de carga mientras el query está pendiente", () => {
    mockDetail({ data: undefined, isPending: true });
    renderDetail();

    expect(screen.getByText("Cargando detalle del conductor…")).toBeInTheDocument();
  });

  it("muestra un mensaje de error cuando el query falla", () => {
    mockDetail({ data: undefined, isError: true });
    renderDetail();

    expect(screen.getByText("No se pudo cargar el detalle del conductor.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Volver a conductores" })).toHaveAttribute("href", "/drivers");
  });
});
