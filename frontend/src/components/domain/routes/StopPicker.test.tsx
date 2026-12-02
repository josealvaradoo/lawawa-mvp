import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { StopPicker } from "./StopPicker";

interface MapLoaderProps {
  label: string;
  points: { x: number; y: number }[];
  selectedPoint?: { x: number; y: number } | null;
  onPointSelect?: (point: { x: number; y: number }) => void;
}

const { mapProps, onPointSelect, onAdd, onCancel } = vi.hoisted(() => ({
  mapProps: [] as MapLoaderProps[],
  onPointSelect: vi.fn(),
  onAdd: vi.fn(),
  onCancel: vi.fn(),
}));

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

describe("StopPicker", () => {
  beforeEach(() => {
    mapProps.length = 0;
    onPointSelect.mockReset();
    onAdd.mockReset();
    onCancel.mockReset();
  });

  it("keeps Add disabled with an explanation until a point is selected", () => {
    render(
      <StopPicker
        points={[{ x: 1, y: 2 }]}
        selectedPoint={null}
        onPointSelect={onPointSelect}
        onAdd={onAdd}
        routeName="Ruta Norte"
      />,
    );

    const addButton = screen.getByRole("button", { name: "Añadir punto" });
    expect(addButton).toBeDisabled();
    expect(addButton).toHaveAttribute("aria-describedby");
    expect(screen.getByText("Coloca un marcador en el mapa para poder añadir el punto.")).toBeInTheDocument();
    expect(screen.getByText("Se añadirá a la ruta «Ruta Norte».")).toBeInTheDocument();
    expect(mapProps[0].points).toEqual([{ x: 1, y: 2 }]);

    fireEvent.click(screen.getByRole("button", { name: "Área del mapa para colocar una parada" }));
    expect(onPointSelect).toHaveBeenCalledWith({ x: 10.35, y: -68.15 });
  });

  it("announces the selected coordinates and exposes add and cancel actions", () => {
    render(
      <StopPicker
        points={[]}
        selectedPoint={{ x: 10.35, y: -68.15 }}
        onPointSelect={onPointSelect}
        onAdd={onAdd}
        onCancel={onCancel}
      />,
    );

    expect(screen.getByRole("status", { name: "Parada colocada" })).toBeInTheDocument();
    expect(screen.getByRole("status", { name: "Coordenadas seleccionadas" })).toHaveTextContent("10,350");
    expect(screen.getByRole("status", { name: "Coordenadas seleccionadas" })).toHaveTextContent("-68,150");
    expect(mapProps[0].selectedPoint).toEqual({ x: 10.35, y: -68.15 });

    fireEvent.click(screen.getByRole("button", { name: "Añadir punto" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(onAdd).toHaveBeenCalledOnce();
    expect(onCancel).toHaveBeenCalledOnce();
  });
});
