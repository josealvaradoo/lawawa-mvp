import type { BadgeTone, Driver, Duty, DutyStatus, Vehicle } from "./types";
import { formatCoordinate } from "./format";

// Fixed reference time keeps fixture-derived statuses deterministic during prerender.
const DEMO_NOW = new Date("2026-05-23T08:45:00");

export function driverFullName(driver: Pick<Driver, "firstName" | "lastName">): string {
  return driver.firstName + " " + driver.lastName;
}

export function driverInitials(driver: Pick<Driver, "firstName" | "lastName">): string {
  return driver.firstName.charAt(0) + driver.lastName.charAt(0);
}

export function vehicleLabel(vehicle: Vehicle): string {
  return vehicle.brand + " " + vehicle.model;
}

export function routePointLabel(index: number, point: { x: number; y: number }): string {
  return "Punto " + (index + 1) + " · x " + formatCoordinate(point.x) + ", y " + formatCoordinate(point.y);
}

export function dutyStatus(duty: Duty, now: Date = DEMO_NOW): DutyStatus {
  if (!duty.isActive) return "cancelled";
  const start = new Date(duty.startAt).getTime();
  const end = new Date(duty.endAt).getTime();
  const current = now.getTime();
  if (current < start) return "scheduled";
  if (current <= end) return "inTransit";
  return "completed";
}

export function dutyStatusLabel(status: DutyStatus): string {
  const labels: Record<DutyStatus, string> = {
    scheduled: "Programado",
    inTransit: "En ruta",
    completed: "Completado",
    delayed: "Retrasado",
    cancelled: "Cancelado",
  };
  return labels[status];
}

export function dutyStatusTone(status: DutyStatus): BadgeTone {
  const tones: Record<DutyStatus, BadgeTone> = {
    scheduled: "brand",
    inTransit: "info",
    completed: "active",
    delayed: "pending",
    cancelled: "offline",
  };
  return tones[status];
}
