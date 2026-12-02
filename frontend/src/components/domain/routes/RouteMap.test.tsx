import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { RouteMap } from "./RouteMap";

type DirectionsState = {
  data?: { coordinates: [number, number][]; distanceMeters: number; durationSeconds: number };
  isFetching: boolean;
  isError: boolean;
};

const { useRouteDirections, loaderProps } = vi.hoisted(() => ({
  useRouteDirections: vi.fn(),
  loaderProps: [] as { label: string; routeGeometry?: [number, number][] | null }[],
}));

vi.mock("@/hooks/routes/useRouteDirections", () => ({ useRouteDirections }));
vi.mock("./MapboxRouteMapLoader", () => ({
  MapboxRouteMapLoader: (props: { label: string; routeGeometry?: [number, number][] | null }) => {
    loaderProps.push(props);
    return <div aria-label={props.label} data-road={props.routeGeometry ? "yes" : "no"} role="img" />;
  },
}));

const points = [{ x: 10.4922, y: -66.8707 }, { x: 10.499, y: -66.844 }];

describe("RouteMap road directions", () => {
  beforeEach(() => {
    useRouteDirections.mockReset();
    loaderProps.length = 0;
  });

  it("passes the road geometry to the map and summarizes distance and duration", () => {
    const coordinates: [number, number][] = [[-66.870892, 10.492204], [-66.843654, 10.499004]];
    useRouteDirections.mockReturnValue({
      data: { coordinates, distanceMeters: 5294, durationSeconds: 977 },
      isFetching: false,
      isError: false,
    } satisfies DirectionsState);

    render(<RouteMap points={points} routeName="Ruta Norte" />);

    expect(loaderProps[0].routeGeometry).toEqual(coordinates);
    expect(screen.getByText("Ruta por calles · 5,3 km · 16 min")).toBeInTheDocument();
  });

  it("keeps the straight line as a fallback while loading or on failure", () => {
    useRouteDirections.mockReturnValue({ isFetching: true, isError: false } satisfies DirectionsState);
    const loading = render(<RouteMap points={points} routeName="Ruta Norte" />);
    expect(loaderProps[0].routeGeometry).toBeNull();
    expect(screen.getByText("Calculando ruta por calles…")).toBeInTheDocument();
    loading.unmount();

    loaderProps.length = 0;
    useRouteDirections.mockReturnValue({ isFetching: false, isError: true } satisfies DirectionsState);
    render(<RouteMap points={points} routeName="Ruta Norte" />);
    expect(loaderProps[0].routeGeometry).toBeNull();
    expect(screen.getByText("No se pudo calcular la ruta por calles. Se muestra la línea directa.")).toBeInTheDocument();
  });
});
