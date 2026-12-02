import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Input } from "./Input";

describe("Input", () => {
  it("exposes its label, placeholder and change handler", async () => {
    const onChange = vi.fn();
    render(<Input label="Nombre" placeholder="Ej. Carlos" onChange={onChange} />);

    const input = screen.getByLabelText("Nombre");
    expect(input).toHaveAttribute("placeholder", "Ej. Carlos");
    await userEvent.type(input, "Carlos");

    expect(onChange).toHaveBeenCalled();
  });

  it("marks the control invalid and announces its error", () => {
    render(<Input label="Correo" error="El correo es obligatorio" />);

    expect(screen.getByLabelText("Correo")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("El correo es obligatorio")).toBeInTheDocument();
  });
});
