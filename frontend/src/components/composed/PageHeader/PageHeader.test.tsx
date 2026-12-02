import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PageHeader } from "./PageHeader";

describe("PageHeader", () => {
  it("renders title, subtitle and action", () => {
    render(<PageHeader title="Conductores" subtitle="Gestiona la flota." action={<button>Nuevo conductor</button>} />);

    expect(screen.getByRole("heading", { level: 1, name: "Conductores" })).toBeInTheDocument();
    expect(screen.getByText("Gestiona la flota.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Nuevo conductor" })).toBeInTheDocument();
  });
});
