import {
  driverFullName,
  driverInitials,
  dutyStatus,
  dutyStatusLabel,
  dutyStatusTone,
  vehicleLabel,
} from "@/lib/domain";
import type { BadgeTone, Driver, Duty, DutyStatus, Route, Vehicle } from "@/lib/types";
import { hasOverlappingDuty } from "./duty-overlap";

export interface DutyCatalog {
  drivers: Driver[];
  vehicles: Vehicle[];
  routes: Route[];
}

export interface DutyView {
  driver?: Driver;
  vehicle?: Vehicle;
  route?: Route;
  driverName: string;
  driverInitials: string;
  vehicleName: string;
  vehiclePlate: string;
  routeName: string;
  status: DutyStatus;
  statusLabel: string;
  statusTone: BadgeTone;
  durationMinutes: number;
  durationLabel: string;
}

export interface DutyCheck {
  label: string;
  ok: boolean;
}

export function dutyDurationMinutes(duty: Duty): number {
  const start = new Date(duty.startAt).getTime();
  const end = new Date(duty.endAt).getTime();
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return 0;
  return Math.round((end - start) / 60_000);
}

export function formatDutyDuration(minutes: number): string {
  if (minutes <= 0) return "Duración no válida";
  if (minutes < 60) return minutes + " min";
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? hours + " h" : hours + " h " + rest + " min";
}

export function describeDuty(duty: Duty, catalog: DutyCatalog): DutyView {
  const driver = catalog.drivers.find((item) => item.id === duty.driverId);
  const vehicle = catalog.vehicles.find((item) => item.id === duty.vehicleId);
  const route = catalog.routes.find((item) => item.id === duty.routeId);
  const status = dutyStatus(duty);
  const durationMinutes = dutyDurationMinutes(duty);

  return {
    driver,
    vehicle,
    route,
    driverName: driver ? driverFullName(driver) : "Conductor no disponible",
    driverInitials: driver ? driverInitials(driver) : "—",
    vehicleName: vehicle ? vehicleLabel(vehicle) : "Vehículo no disponible",
    vehiclePlate: vehicle ? vehicle.plate : "—",
    routeName: route ? route.name : "Ruta no disponible",
    status,
    statusLabel: dutyStatusLabel(status),
    statusTone: dutyStatusTone(status),
    durationMinutes,
    durationLabel: formatDutyDuration(durationMinutes),
  };
}

export function dutyChecks(duty: Duty, duties: Duty[], view: DutyView): DutyCheck[] {
  return [
    { label: "Ruta activa", ok: Boolean(view.route?.isActive) },
    { label: "Vehículo activo", ok: Boolean(view.vehicle?.isActive) },
    { label: "Conductor activo", ok: Boolean(view.driver?.isActive) },
    { label: "Ventana válida", ok: dutyDurationMinutes(duty) > 0 },
    {
      label: "Sin solapamiento de vehículo",
      ok: !hasOverlappingDuty(duties, duty.vehicleId, duty.startAt, duty.endAt, duty.id),
    },
  ];
}

export function dutyValidationMessages(checks: DutyCheck[]): string[] {
  const reasons: Record<string, string> = {
    "Ruta activa": "La ruta asignada no está disponible.",
    "Vehículo activo": "El vehículo asignado no está disponible.",
    "Conductor activo": "El conductor asignado no está disponible.",
    "Ventana válida": "La hora de fin debe ser posterior a la hora de inicio.",
    "Sin solapamiento de vehículo": "El vehículo ya tiene otro turno activo en esta ventana.",
  };

  return checks.filter((check) => !check.ok).map((check) => reasons[check.label] ?? "Revisar la asignación del turno.");
}

export function normalizeSearch(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("es");
}
