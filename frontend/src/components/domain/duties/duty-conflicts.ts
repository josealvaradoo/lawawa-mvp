import type { DutyView } from "@/lib/duty/duty.type";

export type DutyConflictResource = "vehicle" | "driver";

/** Window plus resource ids submitted by the duty form, or an existing duty. */
export interface DutyConflictCandidate {
  id?: string;
  isActive?: boolean;
  vehicleId: string;
  driverId: string;
  startAt: string;
  endAt: string;
}

/** A structured overlap: which resource collides and which active duty owns it. */
export interface DutyConflict {
  resource: DutyConflictResource;
  duty: DutyView;
}

const resourceLabels: Record<DutyConflictResource, string> = {
  vehicle: "vehículo",
  driver: "conductor",
};

interface Window {
  start: number;
  end: number;
}

function parseWindow(duty: Pick<DutyConflictCandidate, "startAt" | "endAt">): Window | null {
  const start = new Date(duty.startAt).getTime();
  const end = new Date(duty.endAt).getTime();
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return null;
  return { start, end };
}

/**
 * Mirrors backend/src/common/intervals/overlap.ts on the client: only active
 * duties, half-open [startAt, endAt) windows, edited duty excluded, vehicle
 * checked before driver. The result is a preview; the server 409 is authoritative.
 */
export function findDutyConflicts(
  duties: readonly DutyView[] | undefined,
  candidate: DutyConflictCandidate,
): DutyConflict[] {
  if (candidate.isActive === false) return [];
  const window = parseWindow(candidate);
  if (!window) return [];

  const activeDuties = (duties ?? []).filter((duty) => duty.isActive && (!candidate.id || duty.id !== candidate.id));
  const conflicts: DutyConflict[] = [];

  for (const resource of ["vehicle", "driver"] as const) {
    const candidateResourceId = resource === "vehicle" ? candidate.vehicleId : candidate.driverId;
    if (!candidateResourceId) continue;

    for (const duty of activeDuties) {
      const dutyResourceId = resource === "vehicle" ? duty.vehicleId : duty.driverId;
      if (dutyResourceId !== candidateResourceId) continue;

      const otherWindow = parseWindow(duty);
      if (!otherWindow) continue;
      if (otherWindow.start < window.end && otherWindow.end > window.start) {
        conflicts.push({ resource, duty });
      }
    }
  }

  return conflicts;
}

export function dutyConflictLabel(conflict: DutyConflict): string {
  return `Posible solapamiento de ${resourceLabels[conflict.resource]} con el turno ${conflict.duty.id}`;
}

export function dutyConflictInstructions(conflict: DutyConflict): string {
  return `Cambia el ${resourceLabels[conflict.resource]} o ajusta el horario para evitar el solapamiento con el turno ${conflict.duty.id}.`;
}
