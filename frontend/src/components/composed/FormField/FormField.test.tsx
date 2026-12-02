import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FormField } from "./FormField";

describe("FormField", () => {
  it("shows the Spanish label and backend key", () => {
    render(<FormField label="Nombre" schemaKey="firstName" hint="Nombre de pila"><input aria-label="Nombre" /></FormField>);

    expect(screen.getByText("firstName")).toHaveClass("font-wawa-mono");
    expect(screen.getByText("Nombre de pila")).toBeInTheDocument();
  });
});
