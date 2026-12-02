import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FormField } from "./FormField";

describe("FormField", () => {
  it("shows the Spanish label and backend key", () => {
    render(<FormField label="Nombre" schemaKey="firstName" hint="Nombre de pila"><input aria-label="Nombre" /></FormField>);

    expect(screen.getByText("firstName")).toHaveClass("font-wawa-mono");
    expect(screen.getByText("Nombre de pila")).toBeInTheDocument();
  });

  it("connects an inline error to its control", () => {
    render(
      <FormField label="Inicio" schemaKey="startAt" error="La hora de inicio es obligatoria.">
        <input aria-label="Inicio" />
      </FormField>,
    );

    const input = screen.getByLabelText("Inicio");
    const error = screen.getByRole("alert");
    expect(error).toHaveTextContent("La hora de inicio es obligatoria.");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAttribute("aria-describedby", error.id);
  });
});
