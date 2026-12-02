import type { DutyView } from "@/lib/duty/duty.type";
import type { BadgeTone } from "@/lib/types";

export function dutyStateLabel(duty: DutyView): string {
  return duty.isActive ? "Activo" : "Inactivo";
}

export function dutyStateTone(duty: DutyView): BadgeTone {
  return duty.isActive ? "active" : "offline";
}

export function dutyDurationMinutes(duty: DutyView): number {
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

export function normalizeSearch(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("es");
}
