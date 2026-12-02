import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { DriverView } from "@/lib/driver/driver.type";
import type { DutyView } from "@/lib/duty/duty.type";
import type { RouteView } from "@/lib/route/route.type";
import type { VehicleView } from "@/lib/vehicle/vehicle.type";
import { OverviewView } from "./OverviewView";

const dutyId = "507f1f77bcf86cd799439014";

const duty: DutyView = {
  id: dutyId,
  routeId: "r1",
  vehicleId: "v1",
  driverId: "d1",
  routeName: "Ruta Norte",
  vehicleName: "Kangoo 01",
  driverName: "Carlos Ramírez",
  startAt: "2026-05-23T07:30:00.000Z",
  endAt: "2026-05-23T08:28:00.000Z",
  isActive: true,
};

const driver: DriverView = {
  id: "d1", firstName: "Carlos", lastName: "Ramírez", birthdate: "1990-01-01",
  dni: "V-1", email: "carlos@test.com", phoneNumber: "+58 412", avatar: "", isActive: true,
};
const route: RouteView = { id: "r1", name: "Ruta Norte", points: [{ x: 1, y: 2 }], isActive: true };
const vehicle: VehicleView = {
  id: "v1", name: "Kangoo 01", brand: "Renault", model: "Kangoo", plate: "ABC-1284",
  maxPassengers: 18, color: "Blanco", isActive: true,
};

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));
vi.mock("@/hooks/duties/useDuties", () => ({
  useAllDuties: () => ({ data: [duty], isPending: false, isError: false }),
}));
vi.mock("@/hooks/drivers/useDrivers", () => ({
  useAllDrivers: () => ({ data: [driver], isPending: false, isError: false }),
}));
vi.mock("@/hooks/routes/useRoutes", () => ({
  useAllRoutes: () => ({ data: [route], isPending: false, isError: false }),
}));
vi.mock("@/hooks/vehicles/useVehicles", () => ({
  useAllVehicles: () => ({ data: [vehicle], isPending: false, isError: false }),
}));

describe("OverviewView", () => {
  it("shows only the last 5 characters of the duty id", () => {
    render(<OverviewView />);

    expect(screen.getByText("39014")).toBeInTheDocument();
    expect(screen.queryByText(dutyId)).not.toBeInTheDocument();
  });
});
