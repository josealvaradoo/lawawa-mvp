import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "./Button";

describe("Button", () => {
  it("renders its Spanish label and calls onClick", async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Guardar cambios</Button>);

    await userEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));

    expect(onClick).toHaveBeenCalledOnce();
  });

  it("does not call onClick when disabled", async () => {
    const onClick = vi.fn();
    render(<Button disabled onClick={onClick}>Cancelar</Button>);

    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));

    expect(onClick).not.toHaveBeenCalled();
  });

  it("blocks clicks and exposes busy state while saving", async () => {
    const onClick = vi.fn();
    render(<Button busy onClick={onClick}>Guardando…</Button>);

    const button = screen.getByRole("button", { name: /Guardando/ });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");

    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });
});
