import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { EmptyState } from "./EmptyState";

describe("EmptyState", () => {
  it("renders explanation and action", () => {
    render(<EmptyState title="Sin vehículos" description="Aún no hay unidades registradas." action={<button>Agregar vehículo</button>} />);

    expect(screen.getByText("Sin vehículos")).toBeInTheDocument();
    expect(screen.getByText("Aún no hay unidades registradas.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Agregar vehículo" })).toBeInTheDocument();
  });
});
