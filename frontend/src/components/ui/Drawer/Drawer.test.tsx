import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Drawer } from "./Drawer";

describe("Drawer", () => {
  it("renders a modal dialog and calls onClose", async () => {
    const onClose = vi.fn();
    render(<Drawer open title="Nuevo conductor" onClose={onClose}><p>Formulario</p></Drawer>);

    expect(screen.getByRole("dialog", { name: "Nuevo conductor" })).toHaveAttribute("aria-modal", "true");
    expect(screen.getByText("Formulario")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Cerrar" }));

    expect(onClose).toHaveBeenCalledOnce();
  });

  it("renders nothing when closed", () => {
    render(<Drawer open={false} title="Nuevo conductor" onClose={() => undefined}><p>Formulario</p></Drawer>);

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
