import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Badge } from "./Badge";

describe("Badge", () => {
  it("renders its status text", () => {
    render(<Badge tone="active">Verificado</Badge>);

    expect(screen.getByText("Verificado")).toBeInTheDocument();
  });
});
