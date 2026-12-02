import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { DutyView } from "@/lib/duty/duty.type";
import { DutyTable } from "./DutyTable";

const duty: DutyView = {
  id: "507f1f77bcf86cd799439014",
  routeId: "507f1f77bcf86cd799439013",
  vehicleId: "507f1f77bcf86cd799439012",
  driverId: "507f1f77bcf86cd799439011",
  routeName: "Ruta Norte",
  vehicleName: "Kangoo 01",
  driverName: "Carlos Ramírez",
  startAt: "2026-05-23T07:30:00.000Z",
  endAt: "2026-05-23T08:28:00.000Z",
  isActive: true,
};

describe("DutyTable", () => {
  it("renders backend-provided names and no ID column", () => {
    render(<DutyTable duties={[duty]} />);

    expect(screen.queryByRole("columnheader", { name: "ID" })).not.toBeInTheDocument();
    expect(screen.getByText("Ruta Norte")).toBeInTheDocument();
    expect(screen.getByText("Carlos Ramírez")).toBeInTheDocument();
    expect(screen.getByText("Kangoo 01")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver detalle" })).toHaveAttribute("href", "/duties/" + duty.id);
  });
});
