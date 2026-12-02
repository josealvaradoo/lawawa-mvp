import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppStateProvider } from "@/components/providers/AppStateProvider";
import { VehicleDetailView } from "./VehicleDetailView";

vi.mock("next/navigation", () => ({ usePathname: () => "/vehicles/VEH-1284" }));

function renderDetail(id: string) {
  return render(
    <AppStateProvider>
      <VehicleDetailView id={id} />
    </AppStateProvider>,
  );
}

describe("VehicleDetailView", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("muestra placa, ficha técnica, documentación, asignación y capacidad", () => {
    renderDetail("VEH-1284");

    expect(screen.getByText("ABC-1284")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Kangoo 01" })).toBeInTheDocument();
    expect(screen.getByText("Renault Kangoo")).toBeInTheDocument();
    expect(screen.getByText("Blanco perla")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Documentación" })).toBeInTheDocument();
    expect(screen.getByText("Ruta Norte — Planta Valencia")).toBeInTheDocument();
    expect(screen.getByText("Carlos Ramírez")).toBeInTheDocument();

    const capacity = screen.getByRole("progressbar", { name: "Capacidad máxima de ABC-1284" });
    expect(capacity).toHaveAttribute("aria-valuemax", "18");
    expect(capacity).toHaveAttribute("aria-valuenow", "18");
    expect(screen.getByText("18 pasajeros")).toBeInTheDocument();
  });

  it("informa cuando el vehículo no existe", () => {
    renderDetail("VEH-9999");

    expect(screen.getByRole("heading", { name: "Vehículo no encontrado" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Volver a vehículos" })).toHaveAttribute("href", "/vehicles");
  });
});
