import { driverFullName } from "@/lib/domain";
import type { DriverView } from "@/lib/driver/driver.type";
import type { BadgeTone, DutyView, RouteView, VehicleView } from "@/lib/types";

export interface DriverAssignment {
  duty: DutyView;
  vehicle: VehicleView;
  route?: RouteView;
}

export interface DriverStatus {
  label: string;
  tone: BadgeTone;
}

export function driverStatus(driver: DriverView): DriverStatus {
  return driver.isActive
    ? { label: "Activo", tone: "active" }
    : { label: "Inactivo", tone: "offline" };
}

export function matchesDriverSearch(driver: DriverView, query: string): boolean {
  const normalized = query.trim().toLocaleLowerCase("es");
  if (!normalized) return true;

  return [driverFullName(driver), driver.dni, driver.email, driver.phoneNumber]
    .some((value) => value.toLocaleLowerCase("es").includes(normalized));
}
