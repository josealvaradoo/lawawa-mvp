import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { DutyView } from "@/lib/duty/duty.type";
import { DutyTable } from "./DutyTable";

function iso(local: string): string {
  return new Date(local).toISOString();
}

const duty: DutyView = {
  id: "507f1f77bcf86cd799439014",
  routeId: "507f1f77bcf86cd799439013",
  vehicleId: "507f1f77bcf86cd799439012",
  driverId: "507f1f77bcf86cd799439011",
  routeName: "Ruta Norte",
  vehicleName: "Kangoo 01",
  driverName: "Carlos Ramírez",
  startAt: iso("2026-05-23T07:30"),
  endAt: iso("2026-05-23T08:28"),
  isActive: true,
};

function overlapping(id: string, overrides: Partial<DutyView> = {}): DutyView {
  return {
    ...duty,
    id,
    driverId: "p2",
    startAt: iso("2026-05-23T08:00"),
    endAt: iso("2026-05-23T08:15"),
    ...overrides,
  };
}

describe("DutyTable", () => {
  it("renders backend-provided names and no ID column", () => {
    render(<DutyTable duties={[duty]} />);

    expect(screen.queryByRole("columnheader", { name: "ID" })).not.toBeInTheDocument();
    expect(screen.getByText("Ruta Norte")).toBeInTheDocument();
    expect(screen.getByText("Carlos Ramírez")).toBeInTheDocument();
    expect(screen.getByText("Kangoo 01")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver detalle" })).toHaveAttribute("href", "/duties/" + duty.id);
  });

  it("no muestra alerta de solapamiento cuando no hay otro turno activo que se solape", () => {
    render(<DutyTable duties={[duty, overlapping("d-touch", { startAt: duty.endAt, endAt: iso("2026-05-23T09:00") })]} />);

    expect(screen.queryByText(/Posible solapamiento/)).not.toBeInTheDocument();
  });

  it("muestra una insignia incident con el turno en conflicto en español", () => {
    render(<DutyTable duties={[duty, overlapping("d-conflict")]} />);

    const badge = screen.getByText("Posible solapamiento de vehículo con el turno d-conflict");
    expect(badge).toBeInTheDocument();
    expect(screen.getAllByLabelText(/Cambia el vehículo o ajusta el horario/).length).toBeGreaterThan(0);
  });

  it("calcula conflictos con los turnos activos aunque el filtro oculte el turno en conflicto", () => {
    render(<DutyTable duties={[duty]} allDuties={[duty, overlapping("d-oculto")]} />);

    expect(screen.getByText("Posible solapamiento de vehículo con el turno d-oculto")).toBeInTheDocument();
  });

  it("ignora turnos inactivos al calcular conflictos", () => {
    render(<DutyTable duties={[duty, overlapping("d-inactive", { isActive: false })]} />);

    expect(screen.queryByText(/Posible solapamiento/)).not.toBeInTheDocument();
  });
});
