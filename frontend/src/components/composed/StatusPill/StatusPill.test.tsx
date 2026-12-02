import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StatusPill } from "./StatusPill";

describe("StatusPill", () => {
  it("renders the Spanish status label", () => {
    render(<StatusPill label="En ruta" tone="info" />);

    expect(screen.getByText("En ruta")).toBeInTheDocument();
  });
});
