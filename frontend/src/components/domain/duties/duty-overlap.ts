import { HttpError } from "@/lib/http";

const SAVE_ERROR = "No se pudo guardar el turno. Inténtalo de nuevo.";
const VEHICLE_CONFLICT = "El vehículo ya tiene un turno solapado en ese horario.";
const DRIVER_CONFLICT = "El conductor ya tiene un turno solapado en ese horario.";
const GENERIC_CONFLICT = "El turno se solapa con otro turno activo.";

function backendMessage(body: string): string {
  try {
    const parsed: unknown = JSON.parse(body);
    if (parsed && typeof parsed === "object" && "message" in parsed) {
      const message = (parsed as { message?: unknown }).message;
      if (typeof message === "string") return message;
      if (Array.isArray(message)) {
        return message.filter((item): item is string => typeof item === "string").join(" ");
      }
    }
  } catch {
    return body;
  }
  return body;
}

/** Translates the backend conflict response; overlap is never recomputed here. */
export function dutyOverlapMessage(error: unknown): string {
  if (!(error instanceof HttpError) || error.status !== 409) return SAVE_ERROR;

  const message = backendMessage(error.body).toLocaleLowerCase("es");
  if (message.includes("driver") || message.includes("conductor")) return DRIVER_CONFLICT;
  if (message.includes("vehicle") || message.includes("vehículo") || message.includes("vehiculo")) {
    return VEHICLE_CONFLICT;
  }
  return GENERIC_CONFLICT;
}

export type DutyConflictField = "vehicleId" | "driverId";

/** Maps the backend 409 body to the control that must be corrected. */
export function dutyConflictField(error: unknown): DutyConflictField | null {
  if (!(error instanceof HttpError) || error.status !== 409) return null;

  const message = backendMessage(error.body).toLocaleLowerCase("es");
  if (message.includes("vehicle") || message.includes("vehículo") || message.includes("vehiculo")) {
    return "vehicleId";
  }
  if (message.includes("driver") || message.includes("conductor")) return "driverId";
  return null;
}
