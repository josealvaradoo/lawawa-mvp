import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Card } from "./Card";

describe("Card", () => {
  it("renders a title and its children", () => {
    render(<Card title="Ficha técnica"><p>Contenido de la ficha</p></Card>);

    expect(screen.getByText("Ficha técnica")).toBeInTheDocument();
    expect(screen.getByText("Contenido de la ficha")).toBeInTheDocument();
  });
});
