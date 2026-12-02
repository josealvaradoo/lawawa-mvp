import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { KpiCard } from "./KpiCard";

describe("KpiCard", () => {
  it("renders a numeric metric with tabular numerals", () => {
    render(<KpiCard label="Turnos de hoy" value="24" foot="programados" />);

    expect(screen.getByText("Turnos de hoy")).toBeInTheDocument();
    expect(screen.getByText("24")).toHaveClass("tabular-nums");
    expect(screen.getByText("programados")).toBeInTheDocument();
  });
});
