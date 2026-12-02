import { formatCoordinate } from "./format";
import type { RoutePointPayload } from "./route/route.type";
import type { DriverView } from "./driver/driver.type";
import type { VehicleView } from "./vehicle/vehicle.type";

export function driverFullName(driver: Pick<DriverView, "firstName" | "lastName">): string {
  return driver.firstName + " " + driver.lastName;
}

export function driverInitials(driver: Pick<DriverView, "firstName" | "lastName">): string {
  return driver.firstName.charAt(0) + driver.lastName.charAt(0);
}

export function vehicleLabel(vehicle: VehicleView): string {
  return vehicle.brand + " " + vehicle.model;
}

export function routePointLabel(index: number, point: RoutePointPayload): string {
  return "Punto " + (index + 1) + " · x " + formatCoordinate(point.x) + ", y " + formatCoordinate(point.y);
}

export function shortDutyId(id: string): string {
  return id.slice(-5);
}
