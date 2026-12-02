import { describe, expect, it } from "vitest";
import { HttpError } from "@/lib/http";
import { mapDriverSaveError } from "./driver-error";

function httpError(status: number, body: unknown) {
  return new HttpError(
    status,
    typeof body === "string" ? body : JSON.stringify(body),
    "http://api.test/drivers",
  );
}

describe("mapDriverSaveError", () => {
  it("maps Nest validation messages to Spanish field errors", () => {
    const result = mapDriverSaveError(httpError(400, {
      statusCode: 400,
      message: [
        "firstName should not be empty",
        "email must be an email",
        "avatar must be a URL",
      ],
      error: "Bad Request",
    }));

    expect(result.fieldErrors).toEqual({
      firstName: "Revisa el nombre del conductor.",
      email: "Introduce un correo electrónico válido.",
      avatar: "Introduce una URL de avatar válida.",
    });
    expect(result.bannerMessage).toBe("");
  });

  it("maps Standard Schema issue paths and keeps unknown failures in the banner", () => {
    const result = mapDriverSaveError(httpError(400, {
      statusCode: 400,
      message: [
        { path: ["dni"], message: "Invalid dni" },
        { path: ["phoneNumber"], message: "Invalid phoneNumber" },
        { message: "unexpected payload" },
      ],
    }));

    expect(result.fieldErrors).toEqual({
      dni: "Revisa la cédula del conductor.",
      phoneNumber: "Introduce un teléfono válido.",
    });
    expect(result.bannerMessage).toBe("Los datos del conductor no son válidos. Revisa los campos marcados.");
  });

  it("maps a plain response body when it identifies a field", () => {
    const result = mapDriverSaveError(httpError(400, "birthdate must be a valid date"));

    expect(result.fieldErrors).toEqual({ birthdate: "Introduce una fecha de nacimiento válida." });
    expect(result.bannerMessage).toBe("");
  });

  it("keeps API failures without an identifiable field in a Spanish banner", () => {
    expect(mapDriverSaveError(httpError(500, "boom"))).toEqual({
      fieldErrors: {},
      bannerMessage: "No se pudo guardar el conductor. Inténtalo de nuevo.",
    });
    expect(mapDriverSaveError(httpError(404, { message: "Not found" }))).toEqual({
      fieldErrors: {},
      bannerMessage: "No se encontró el conductor. Inténtalo de nuevo.",
    });
    expect(mapDriverSaveError(new Error("network"))).toEqual({
      fieldErrors: {},
      bannerMessage: "No se pudo guardar el conductor. Inténtalo de nuevo.",
    });
  });
});
