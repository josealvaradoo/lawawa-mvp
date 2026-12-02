import type { DriverPayload } from "@/lib/driver/driver.type";
import { HttpError } from "@/lib/http";

export type DriverFieldErrors = Partial<Record<keyof DriverPayload, string>>;

export interface DriverSaveError {
  fieldErrors: DriverFieldErrors;
  bannerMessage: string;
}

const FIELD_MESSAGES: DriverFieldErrors = {
  firstName: "Revisa el nombre del conductor.",
  lastName: "Revisa el apellido del conductor.",
  birthdate: "Introduce una fecha de nacimiento válida.",
  dni: "Revisa la cédula del conductor.",
  email: "Introduce un correo electrónico válido.",
  phoneNumber: "Introduce un teléfono válido.",
  avatar: "Introduce una URL de avatar válida.",
};

const FIELDS = Object.keys(FIELD_MESSAGES) as Array<keyof DriverPayload>;
const IGNORED_KEYS = new Set(["statusCode", "status", "error", "code", "url"]);
const INVALID_DATA = "Los datos del conductor no son válidos. Revisa los campos marcados.";
const NOT_FOUND = "No se encontró el conductor. Inténtalo de nuevo.";
const SAVE_FAILED = "No se pudo guardar el conductor. Inténtalo de nuevo.";

interface CollectedErrors {
  fieldErrors: DriverFieldErrors;
  hasUnknown: boolean;
}

function normalize(value: string): string {
  return value
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]/g, " ")
    .toLocaleLowerCase("es");
}

function asField(value: unknown): keyof DriverPayload | null {
  if (typeof value !== "string") return null;
  const normalized = normalize(value).replace(/\s/g, "");
  return FIELDS.find((field) => normalize(field).replace(/\s/g, "") === normalized) ?? null;
}

function fieldFromText(value: string): keyof DriverPayload | null {
  const normalized = normalize(value);
  return FIELDS.find((field) => {
    const token = normalize(field);
    return new RegExp(`(^|[^a-z])${token}([^a-z]|$)`).test(normalized);
  }) ?? null;
}

function fieldFromPath(value: unknown): keyof DriverPayload | null {
  const candidates = Array.isArray(value) ? [...value].reverse() : [value];
  for (const candidate of candidates) {
    const field = asField(candidate);
    if (field) return field;
  }
  return null;
}

function addField(field: keyof DriverPayload, collected: CollectedErrors): void {
  collected.fieldErrors[field] = FIELD_MESSAGES[field] ?? "";
}

function inspectString(value: string, collected: CollectedErrors): void {
  const field = asField(value) ?? fieldFromText(value);
  if (field) {
    addField(field, collected);
  } else if (value.trim()) {
    collected.hasUnknown = true;
  }
}

function collect(value: unknown, collected: CollectedErrors): void {
  if (typeof value === "string") {
    inspectString(value, collected);
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item) => collect(item, collected));
    return;
  }
  if (!value || typeof value !== "object") return;

  const record = value as Record<string, unknown>;
  const issueField = fieldFromPath(record.path ?? record.field ?? record.property ?? record.key);
  if (issueField) {
    addField(issueField, collected);
    return;
  }
  if (typeof record.message === "string") {
    inspectString(record.message, collected);
    return;
  }

  for (const [key, child] of Object.entries(record)) {
    if (IGNORED_KEYS.has(key)) continue;
    const field = asField(key);
    if (field) {
      addField(field, collected);
    } else if (["message", "issues", "errors", "details", "constraints"].includes(key)) {
      collect(child, collected);
    }
  }
}

function fallbackMessage(status: number | undefined): string {
  if (status === 400) return INVALID_DATA;
  if (status === 404) return NOT_FOUND;
  return SAVE_FAILED;
}

/** Translates driver validation failures without exposing backend strings to the user. */
export function mapDriverSaveError(error: unknown): DriverSaveError {
  const collected: CollectedErrors = { fieldErrors: {}, hasUnknown: false };

  if (error instanceof HttpError) {
    let body: unknown;
    try {
      body = JSON.parse(error.body);
    } catch {
      body = error.body;
    }
    collect(body, collected);

    if (Object.keys(collected.fieldErrors).length === 0) {
      return { fieldErrors: {}, bannerMessage: fallbackMessage(error.status) };
    }
    if (collected.hasUnknown) {
      return { fieldErrors: collected.fieldErrors, bannerMessage: fallbackMessage(error.status) };
    }
    return { fieldErrors: collected.fieldErrors, bannerMessage: "" };
  }

  return { fieldErrors: {}, bannerMessage: fallbackMessage(undefined) };
}
