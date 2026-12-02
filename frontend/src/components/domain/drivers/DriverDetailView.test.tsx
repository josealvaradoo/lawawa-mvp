import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AppStateProvider } from "@/components/providers/AppStateProvider";
import { DriverDetailView } from "./DriverDetailView";

function renderDetail(driverId: string) {
  return render(
    <AppStateProvider>
      <DriverDetailView driverId={driverId} />
    </AppStateProvider>,
  );
}

describe("DriverDetailView", () => {
  it("muestra la ficha, la licencia con claves de esquema y el vehículo asignado", () => {
    renderDetail("DRV-1042");

    expect(screen.getByRole("heading", { level: 1, name: "Carlos Ramírez" })).toBeInTheDocument();
    expect(screen.getByText("firstName")).toBeInTheDocument();
    expect(screen.getByText("licenseNumber")).toBeInTheDocument();
    expect(screen.getByText("licenseStatus")).toBeInTheDocument();
    expect(screen.getByText("ABC-1284")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Volver a conductores/ })).toHaveAttribute("href", "/drivers");
  });

  it("muestra un estado vacío cuando el conductor no existe", () => {
    renderDetail("DRV-9999");

    expect(screen.getByRole("heading", { level: 1, name: "Conductor no encontrado" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Volver a conductores" })).toHaveAttribute("href", "/drivers");
  });
});
