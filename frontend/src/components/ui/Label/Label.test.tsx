import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Label } from "./Label";

describe("Label", () => {
  it("associates the label with its control", () => {
    render(<><Label htmlFor="nombre">Nombre</Label><input id="nombre" /></>);

    expect(screen.getByLabelText("Nombre")).toHaveAttribute("id", "nombre");
  });

  it("marks required fields", () => {
    render(<Label htmlFor="dni" required>DNI</Label>);

    expect(screen.getByText("*")).toBeInTheDocument();
  });
});
