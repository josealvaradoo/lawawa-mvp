import type { BadgeTone, Vehicle } from "@/lib/types";

export type VehicleStatusFilter = "all" | "active" | "inactive";

export interface VehicleStatus {
  label: string;
  tone: BadgeTone;
}

export function vehicleStatus(vehicle: Pick<Vehicle, "isActive">): VehicleStatus {
  return vehicle.isActive ? { label: "Activo", tone: "active" } : { label: "Inactivo", tone: "offline" };
}

export function normalizePlate(value: string): string {
  return value.toUpperCase().replace(/\s+/g, "").slice(0, 12);
}

export function vehicleInitials(vehicle: Pick<Vehicle, "name">): string {
  const parts = vehicle.name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "VH";
  return parts.slice(0, 2).map((part) => part.charAt(0)).join("").toUpperCase();
}

export function vehicleType(vehicle: Pick<Vehicle, "maxPassengers">): string {
  if (vehicle.maxPassengers <= 5) return "Sedán";
  if (vehicle.maxPassengers <= 20) return "Van";
  if (vehicle.maxPassengers <= 32) return "Minibús";
  return "Autobús";
}
