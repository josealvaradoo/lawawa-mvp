import { describe, expect, it } from "vitest";
import { HttpError } from "@/lib/http";
import { mapVehicleServerError } from "./vehicle-error";

function apiError(body: unknown, status = 400): HttpError {
  return new HttpError(
    status,
    typeof body === "string" ? body : JSON.stringify(body),
    "http://api.test/vehicles",
  );
}

describe("mapVehicleServerError", () => {
  it("traduce los mensajes de validación de Nest a errores por campo en español", () => {
    const result = mapVehicleServerError(apiError({
      statusCode: 400,
      message: [
        "plate: Required",
        "brand: should not be empty",
        "model: Invalid model",
        "maxPassengers: Expected number, received string",
      ],
      error: "Bad Request",
    }));

    expect(result.fieldErrors).toEqual({
      plate: "La placa es obligatoria.",
      brand: "La marca es obligatoria.",
      model: "El modelo no es válido.",
      maxPassengers: "La capacidad debe ser un número entero mayor que cero.",
    });
    expect(result.bannerMessage).toBeNull();
  });

  it("reconoce issues estructurados y alias de año, capacidad, seguro y permiso", () => {
    const result = mapVehicleServerError(apiError({
      issues: [
        { path: ["year"], message: "Invalid" },
        { path: ["capacity"], message: "Must be positive" },
        { path: ["insuranceExpiration"], message: "Required" },
        { path: ["permit"], message: "Expired" },
      ],
    }));

    expect(result.fieldErrors).toEqual({
      year: "El año no es válido.",
      capacity: "La capacidad debe ser un número entero mayor que cero.",
      insuranceExpiration: "La fecha de vencimiento del seguro es obligatoria.",
      permit: "El permiso está vencido.",
    });
    expect(result.bannerMessage).toBeNull();
  });

  it("traduce un conflicto de placa del backend a un error de campo", () => {
    const result = mapVehicleServerError(apiError({ statusCode: 409, message: "plate already exists" }, 409));

    expect(result.fieldErrors.plate).toBe("La placa ya está registrada.");
    expect(result.bannerMessage).toBeNull();
  });

  it("conserva un aviso en español cuando el fallo no identifica un campo", () => {
    const result = mapVehicleServerError(apiError({ statusCode: 500, message: "Database is down" }, 500));

    expect(result.fieldErrors).toEqual({});
    expect(result.bannerMessage).toBe("No se pudo guardar el vehículo. Inténtalo de nuevo.");
  });

  it("usa el aviso genérico para errores que no son HttpError", () => {
    const result = mapVehicleServerError(new Error("network down"));

    expect(result.fieldErrors).toEqual({});
    expect(result.bannerMessage).toBe("No se pudo guardar el vehículo. Inténtalo de nuevo.");
  });
});
