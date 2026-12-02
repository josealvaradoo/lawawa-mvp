import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Tabs } from "./Tabs";

describe("Tabs", () => {
  it("renders tabs with selection state and reports changes", async () => {
    const onChange = vi.fn();
    render(
      <Tabs
        value="datos"
        onChange={onChange}
        items={[
          { id: "datos", label: "Datos personales", content: <p>Contenido de datos</p> },
          { id: "licencia", label: "Licencia", content: <p>Contenido de licencia</p> },
        ]}
      />,
    );

    expect(screen.getByRole("tab", { name: "Datos personales" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("Contenido de datos")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("tab", { name: "Licencia" }));

    expect(onChange).toHaveBeenCalledWith("licencia");
  });
});
