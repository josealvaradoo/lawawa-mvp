import { driverFullName } from "@/lib/domain";
import type { BadgeTone, Duty, Driver, Route, Vehicle } from "@/lib/types";

export interface DriverAssignment {
  duty: Duty;
  vehicle: Vehicle;
  route?: Route;
}

export interface DriverCompliance {
  label: string;
  tone: BadgeTone;
}

export function driverCompliance(driver: Driver): DriverCompliance {
  return driver.isActive
    ? { label: "Verificada", tone: "active" }
    : { label: "Suspendida", tone: "incident" };
}

export function findDriverAssignment(driverId: string, duties: Duty[], vehicles: Vehicle[], routes: Route[]): DriverAssignment | null {
  const duty = duties.find((item) => item.isActive && item.driverId === driverId);
  if (!duty) return null;

  const vehicle = vehicles.find((item) => item.id === duty.vehicleId);
  if (!vehicle) return null;

  return { duty, vehicle, route: routes.find((item) => item.id === duty.routeId) };
}

export function matchesDriverSearch(driver: Driver, query: string): boolean {
  const normalized = query.trim().toLocaleLowerCase("es");
  if (!normalized) return true;

  return [driverFullName(driver), driver.dni, driver.email, driver.phoneNumber]
    .some((value) => value.toLocaleLowerCase("es").includes(normalized));
}
