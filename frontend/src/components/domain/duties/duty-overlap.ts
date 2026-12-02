import type { Duty } from "@/lib/types";

export const VEHICLE_OVERLAP_MESSAGE = "El vehículo seleccionado ya tiene un turno que se solapa en ese horario.";

function toTime(value: string): number {
  const time = new Date(value).getTime();
  return Number.isFinite(time) ? time : Number.NaN;
}

export function hasOverlappingDuty(
  duties: readonly Duty[],
  vehicleId: string,
  startAt: string,
  endAt: string,
  excludeDutyId?: string,
): boolean {
  const start = toTime(startAt);
  const end = toTime(endAt);

  if (!vehicleId || !Number.isFinite(start) || !Number.isFinite(end) || end <= start) {
    return false;
  }

  return duties.some(
    (duty) =>
      duty.isActive &&
      duty.vehicleId === vehicleId &&
      duty.id !== excludeDutyId &&
      toTime(duty.startAt) < end &&
      toTime(duty.endAt) > start,
  );
}
