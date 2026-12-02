import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Toggle } from "./Toggle";

describe("Toggle", () => {
  it("renders a switch and reports changes", async () => {
    const onChange = vi.fn();
    render(<Toggle label="Activo" checked onChange={onChange} />);

    const toggle = screen.getByRole("switch", { name: "Activo" });
    expect(toggle).toHaveAttribute("aria-checked", "true");

    await userEvent.click(toggle);

    expect(onChange).toHaveBeenCalledWith(false);
  });
});
