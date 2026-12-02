import { HttpError } from "@/lib/http";

export const VEHICLE_SAVE_ERROR_MESSAGE = "No se pudo guardar el vehículo. Inténtalo de nuevo.";

export type VehicleServerField =
  | "name"
  | "brand"
  | "model"
  | "plate"
  | "maxPassengers"
  | "color"
  | "year"
  | "capacity"
  | "insurance"
  | "insuranceExpiration"
  | "permit"
  | "permitExpiration";

export type VehicleFieldErrorMap = Partial<Record<VehicleServerField, string>>;

export interface VehicleServerErrorResult {
  fieldErrors: VehicleFieldErrorMap;
  bannerMessage: string | null;
}

export const VEHICLE_FIELD_LABELS: Record<VehicleServerField, string> = {
  name: "Nombre",
  brand: "Marca",
  model: "Modelo",
  plate: "Placa",
  maxPassengers: "Capacidad máxima",
  color: "Color",
  year: "Año",
  capacity: "Capacidad",
  insurance: "Seguro",
  insuranceExpiration: "Vencimiento del seguro",
  permit: "Permiso",
  permitExpiration: "Vencimiento del permiso",
};

const FIELD_ALIASES: Record<string, VehicleServerField> = {
  name: "name",
  nombre: "name",
  brand: "brand",
  marca: "brand",
  make: "brand",
  model: "model",
  modelo: "model",
  plate: "plate",
  placa: "plate",
  licenseplate: "plate",
  matricula: "plate",
  year: "year",
  año: "year",
  anio: "year",
  maxpassengers: "maxPassengers",
  capacity: "capacity",
  capacidad: "capacity",
  passengers: "capacity",
  color: "color",
  colour: "color",
  insurance: "insurance",
  seguro: "insurance",
  insuranceexpiration: "insuranceExpiration",
  insuranceexpirydate: "insuranceExpiration",
  seguroexpiracion: "insuranceExpiration",
  permit: "permit",
  permiso: "permit",
  permitdate: "permitExpiration",
  permitexpiration: "permitExpiration",
  permisoexpiracion: "permitExpiration",
};

const REQUIRED_MESSAGES: Record<VehicleServerField, string> = {
  name: "El nombre es obligatorio.",
  brand: "La marca es obligatoria.",
  model: "El modelo es obligatorio.",
  plate: "La placa es obligatoria.",
  maxPassengers: "La capacidad es obligatoria.",
  color: "El color es obligatorio.",
  year: "El año es obligatorio.",
  capacity: "La capacidad es obligatoria.",
  insurance: "El seguro es obligatorio.",
  insuranceExpiration: "La fecha de vencimiento del seguro es obligatoria.",
  permit: "El permiso es obligatorio.",
  permitExpiration: "La fecha de vencimiento del permiso es obligatoria.",
};

const INVALID_MESSAGES: Record<VehicleServerField, string> = {
  name: "El nombre no es válido.",
  brand: "La marca no es válida.",
  model: "El modelo no es válido.",
  plate: "La placa no es válida.",
  maxPassengers: "La capacidad debe ser un número entero mayor que cero.",
  color: "El color no es válido.",
  year: "El año no es válido.",
  capacity: "La capacidad debe ser un número entero mayor que cero.",
  insurance: "El seguro no es válido.",
  insuranceExpiration: "La fecha de vencimiento del seguro no es válida.",
  permit: "El permiso no es válido.",
  permitExpiration: "La fecha de vencimiento del permiso no es válida.",
};

const EXPIRED_MESSAGES: Partial<Record<VehicleServerField, string>> = {
  insurance: "El seguro está vencido.",
  insuranceExpiration: "La fecha de vencimiento del seguro ya pasó.",
  permit: "El permiso está vencido.",
  permitExpiration: "La fecha de vencimiento del permiso ya pasó.",
};

interface Candidate {
  field: VehicleServerField | null;
  message: string;
}

function normalizeToken(value: unknown): string {
  return String(value).toLocaleLowerCase("es").replace(/[^a-z0-9áéíóúñ]/gu, "");
}

function fieldFromValue(value: unknown): VehicleServerField | null {
  if (Array.isArray(value)) {
    for (const entry of value) {
      const field = fieldFromValue(entry);
      if (field) return field;
    }
    return null;
  }

  if (typeof value !== "string" && typeof value !== "number") return null;
  return FIELD_ALIASES[normalizeToken(value)] ?? null;
}

function fieldFromText(message: string): VehicleServerField | null {
  const prefixed = message.match(/^\s*([a-záéíóúñ][\w.-]*)\s*:/iu);
  const fromPrefix = fieldFromValue(prefixed?.[1]);
  if (fromPrefix) return fromPrefix;

  const words = message.toLocaleLowerCase("es").match(/[a-z0-9áéíóúñ]+/gu) ?? [];
  for (const word of words) {
    const field = fieldFromValue(word);
    if (field) return field;
  }
  return null;
}

function candidatesFrom(value: unknown, inheritedField: VehicleServerField | null = null): Candidate[] {
  if (typeof value === "string") {
    if (!value.trim()) return [];
    return [{ field: inheritedField ?? fieldFromText(value), message: value }];
  }

  if (Array.isArray(value)) {
    return value.flatMap((entry) => candidatesFrom(entry, inheritedField));
  }

  if (!value || typeof value !== "object") return [];

  const record = value as Record<string, unknown>;
  const field = fieldFromValue(record.path)
    ?? fieldFromValue(record.field)
    ?? fieldFromValue(record.property)
    ?? inheritedField;
  const candidates: Candidate[] = [];

  if (typeof record.message === "string") {
    candidates.push({ field: field ?? fieldFromText(record.message), message: record.message });
  } else if (record.message !== undefined) {
    candidates.push(...candidatesFrom(record.message, field));
  }

  for (const [key, nested] of Object.entries(record)) {
    if (["message", "error", "statusCode", "status", "path", "field", "property"].includes(key)) continue;

    const keyField = fieldFromValue(key);
    if (keyField) {
      candidates.push(...candidatesFrom(nested, keyField));
    } else if (["issues", "details", "errors", "fields"].includes(key)) {
      candidates.push(...candidatesFrom(nested, field));
    }
  }

  return candidates;
}

function parseBody(body: string): unknown {
  try {
    return JSON.parse(body) as unknown;
  } catch {
    return body;
  }
}

function messageFor(field: VehicleServerField, rawMessage: string): string {
  const normalized = rawMessage.toLocaleLowerCase("es");

  if (/\balready\b|\bexists\b|\bduplicate\b|registrad|duplicad/.test(normalized) && field === "plate") {
    return "La placa ya está registrada.";
  }
  if (/required|obligator|empty|missing|falta|necesit/.test(normalized)) {
    return REQUIRED_MESSAGES[field];
  }
  if (/expired|vencid/.test(normalized) && EXPIRED_MESSAGES[field]) {
    return EXPIRED_MESSAGES[field]!;
  }
  if (/positive|integer|number|entero|número|numero/.test(normalized)
    && (field === "capacity" || field === "maxPassengers")) {
    return "La capacidad debe ser un número entero mayor que cero.";
  }

  return INVALID_MESSAGES[field];
}

/** Translates backend validation failures without exposing backend copy to the user. */
export function mapVehicleServerError(error: unknown): VehicleServerErrorResult {
  if (!(error instanceof HttpError)) {
    return { fieldErrors: {}, bannerMessage: VEHICLE_SAVE_ERROR_MESSAGE };
  }

  const fieldErrors: VehicleFieldErrorMap = {};
  let hasUnidentifiedFailure = false;

  for (const candidate of candidatesFrom(parseBody(error.body))) {
    if (!candidate.field) {
      hasUnidentifiedFailure = true;
      continue;
    }
    fieldErrors[candidate.field] ??= messageFor(candidate.field, candidate.message);
  }

  const bannerMessage = Object.keys(fieldErrors).length === 0 || hasUnidentifiedFailure
    ? VEHICLE_SAVE_ERROR_MESSAGE
    : null;

  return { fieldErrors, bannerMessage };
}
