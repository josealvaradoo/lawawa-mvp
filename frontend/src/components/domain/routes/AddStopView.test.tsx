import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AddStopView } from "./AddStopView";

const { push } = vi.hoisted(() => ({ push: vi.fn() }));

vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

describe("AddStopView", () => {
  beforeEach(() => {
    sessionStorage.clear();
    push.mockClear();
  });

  it("places a marker and updates the coordinate readouts when the map is clicked", () => {
    render(<AddStopView />);

    const map = screen.getByRole("button", { name: "Área del mapa para colocar una parada" });
    vi.spyOn(map, "getBoundingClientRect").mockReturnValue({
      bottom: 200,
      height: 200,
      left: 0,
      right: 400,
      toJSON: () => ({}),
      top: 0,
      width: 400,
      x: 0,
      y: 0,
    });

    expect(screen.queryByRole("img", { name: "Parada colocada" })).not.toBeInTheDocument();

    fireEvent.click(map, { clientX: 200, clientY: 100 });

    expect(screen.getByRole("img", { name: "Parada colocada" })).toBeInTheDocument();
    expect(screen.getByRole("status", { name: "Coordenadas seleccionadas" })).toHaveTextContent("10,350");
    expect(screen.getByRole("status", { name: "Coordenadas seleccionadas" })).toHaveTextContent("-68,150");
    expect(screen.getByRole("button", { name: "Añadir punto" })).toBeEnabled();
  });
});
