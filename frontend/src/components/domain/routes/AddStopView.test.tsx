import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AddStopView } from "./AddStopView";

interface MapLoaderProps {
  label: string;
  points: { x: number; y: number }[];
  selectedPoint?: { x: number; y: number } | null;
  onPointSelect?: (point: { x: number; y: number }) => void;
}

const { push, mapProps } = vi.hoisted(() => ({
  push: vi.fn(),
  mapProps: [] as MapLoaderProps[],
}));

vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("./MapboxRouteMapLoader", () => ({
  MapboxRouteMapLoader: (props: MapLoaderProps) => {
    mapProps.push(props);
    return (
      <button
        aria-label={props.label}
        onClick={() => props.onPointSelect?.({ x: 10.35, y: -68.15 })}
        type="button"
      />
    );
  },
}));

describe("AddStopView", () => {
  beforeEach(() => {
    sessionStorage.clear();
    push.mockClear();
    mapProps.length = 0;
  });

  it("places a marker and updates the coordinate readouts when the Mapbox map is clicked", () => {
    render(<AddStopView />);

    const map = screen.getByRole("button", { name: "Área del mapa para colocar una parada" });
    expect(screen.queryByText("Parada colocada")).not.toBeInTheDocument();

    fireEvent.click(map);

    expect(screen.getByRole("status", { name: "Parada colocada" })).toBeInTheDocument();
    expect(screen.getByRole("status", { name: "Coordenadas seleccionadas" })).toHaveTextContent("10,350");
    expect(screen.getByRole("status", { name: "Coordenadas seleccionadas" })).toHaveTextContent("-68,150");
    expect(screen.getByRole("button", { name: "Añadir punto" })).toBeEnabled();
  });

  it("appends the {x,y} point to the existing draft and returns to the form", () => {
    sessionStorage.setItem("wawa.route.draft", JSON.stringify({ name: "Ruta norte", points: [] }));
    render(<AddStopView />);

    fireEvent.click(screen.getByRole("button", { name: "Área del mapa para colocar una parada" }));
    fireEvent.click(screen.getByRole("button", { name: "Añadir punto" }));

    expect(JSON.parse(sessionStorage.getItem("wawa.route.draft") ?? "{}")).toEqual({
      name: "Ruta norte",
      points: [{ x: 10.35, y: -68.15 }],
    });
    expect(push).toHaveBeenCalledWith("/routes/new");
  });

  it("keeps previously added points when appending another stop", () => {
    sessionStorage.setItem("wawa.route.draft", JSON.stringify({
      name: "Ruta norte",
      points: [{ x: 1, y: 2 }],
    }));
    render(<AddStopView />);

    fireEvent.click(screen.getByRole("button", { name: "Área del mapa para colocar una parada" }));
    fireEvent.click(screen.getByRole("button", { name: "Añadir punto" }));

    expect(JSON.parse(sessionStorage.getItem("wawa.route.draft") ?? "{}")).toEqual({
      name: "Ruta norte",
      points: [{ x: 1, y: 2 }, { x: 10.35, y: -68.15 }],
    });
    expect(push).toHaveBeenCalledWith("/routes/new");
  });

  it("shows the draft stops and the selected stop on the map", () => {
    sessionStorage.setItem("wawa.route.draft", JSON.stringify({
      name: "Ruta norte",
      points: [{ x: 1, y: 2 }],
    }));
    render(<AddStopView />);

    fireEvent.click(screen.getByRole("button", { name: "Área del mapa para colocar una parada" }));

    expect(mapProps[0].points).toEqual([{ x: 1, y: 2 }]);
    expect(mapProps[mapProps.length - 1].selectedPoint).toEqual({ x: 10.35, y: -68.15 });
  });
});
