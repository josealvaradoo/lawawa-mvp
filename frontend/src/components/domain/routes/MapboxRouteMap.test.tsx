import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import MapboxRouteMap from "./MapboxRouteMap";

interface FakeMarkerLike {
  element: HTMLElement;
  options: { element?: HTMLElement };
  lngLat?: [number, number];
  map?: FakeMapLike;
  setLngLat(lngLat: [number, number]): FakeMarkerLike;
  addTo(map: FakeMapLike): FakeMarkerLike;
  remove(): void;
}

interface FakeMapLike {
  options: { style: string; center: [number, number]; accessToken: string };
  sources: Record<string, { data: { geometry: { coordinates: number[][] } } }>;
  layers: { id: string }[];
  handlers: Record<string, ((event?: unknown) => void)[]>;
  markers: FakeMarkerLike[];
  bounds?: [[number, number], [number, number]];
  on(type: string, handler: (event?: unknown) => void): FakeMapLike;
  off(type: string, handler: (event?: unknown) => void): FakeMapLike;
  addControl(): FakeMapLike;
  addSource(id: string, source: { data: { geometry: { coordinates: number[][] } } }): void;
  getSource(id: string): unknown;
  removeSource(id: string): void;
  addLayer(layer: { id: string }): void;
  removeLayer(id: string): void;
  fitBounds(bounds: [[number, number], [number, number]]): FakeMapLike;
  easeTo(options: { center: [number, number]; zoom: number; duration: number }): FakeMapLike;
  getCenter(): { lng: number; lat: number };
  isStyleLoaded(): boolean;
  once(type: string, handler: (event?: unknown) => void): FakeMapLike;
  remove(): void;
}

const { instances, styleState } = vi.hoisted(() => ({
  instances: [] as FakeMapLike[],
  styleState: { loaded: true },
}));

vi.mock("mapbox-gl", () => {
  class FakeMap {
    options: { style: string; center: [number, number]; accessToken: string };
    sources: Record<string, { data: { geometry: { coordinates: number[][] } } }> = {};
    layers: { id: string }[] = [];
    handlers: Record<string, ((event?: unknown) => void)[]> = {};
    markers: FakeMarkerLike[] = [];
    bounds?: [[number, number], [number, number]];

    constructor(options: { style: string; center: [number, number]; accessToken: string }) {
      this.options = options;
      instances.push(this as unknown as FakeMapLike);
    }

    on(type: string, handler: (event?: unknown) => void) {
      (this.handlers[type] ??= []).push(handler);
      if (type === "load") handler();
      return this;
    }

    off(type: string, handler: (event?: unknown) => void) {
      this.handlers[type] = (this.handlers[type] ?? []).filter((item) => item !== handler);
      return this;
    }

    addControl() { return this; }
    addSource(id: string, source: { data: { geometry: { coordinates: number[][] } } }) { this.sources[id] = source; }
    getSource(id: string) { return this.sources[id]; }
    removeSource(id: string) { delete this.sources[id]; }
    addLayer(layer: { id: string }) { this.layers.push(layer); }
    removeLayer(id: string) { this.layers = this.layers.filter((item) => item.id !== id); }
    fitBounds(bounds: [[number, number], [number, number]]) { this.bounds = bounds; return this; }
    easeTo() { return this; }
    getCenter() { return { lng: -68.15, lat: 10.35 }; }
    isStyleLoaded() { return styleState.loaded; }
    once(type: string, handler: (event?: unknown) => void) {
      (this.handlers[type] ??= []).push(handler);
      return this;
    }
    remove() {}
  }

  class FakeMarker {
    element: HTMLElement;
    options: { element?: HTMLElement };
    lngLat?: [number, number];
    map?: FakeMapLike;

    constructor(options: { element?: HTMLElement }) {
      this.options = options;
      this.element = options.element ?? document.createElement("div");
    }

    setLngLat(lngLat: [number, number]) { this.lngLat = lngLat; return this; }
    addTo(map: FakeMapLike) { this.map = map; map.markers.push(this as unknown as FakeMarkerLike); return this; }
    remove() {
      if (this.map) this.map.markers = this.map.markers.filter((item) => item !== this);
    }
  }

  return { default: { Map: FakeMap, Marker: FakeMarker, NavigationControl: class {} } };
});

describe("MapboxRouteMap", () => {
  beforeEach(() => {
    instances.length = 0;
    styleState.loaded = true;
    process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN = "pk.test-token";
  });

  it("draws the route line and numbered markers using [longitude, latitude]", async () => {
    render(
      <MapboxRouteMap
        label="Mapa de la ruta Ruta Norte"
        points={[{ x: 10.35, y: -68.15 }, { x: 10.42, y: -68.05 }]}
      />,
    );

    expect(screen.getByLabelText("Mapa de la ruta Ruta Norte")).toBeInTheDocument();
    expect(instances[0].options.style).toBe("mapbox://styles/mapbox/standard");
    expect(instances[0].options.accessToken).toBe("pk.test-token");

    await waitFor(() => expect(instances[0].sources["route-line"]).toBeDefined());
    expect(instances[0].sources["route-line"].data.geometry.coordinates).toEqual([
      [-68.15, 10.35],
      [-68.05, 10.42],
    ]);
    expect(instances[0].bounds).toEqual([[-68.15, 10.35], [-68.05, 10.42]]);
    expect(instances[0].markers.map((marker) => marker.element.textContent)).toEqual(["1", "2"]);
  });

  it("waits for the map style before adding the route source", async () => {
    styleState.loaded = false;
    render(
      <MapboxRouteMap
        label="Mapa de la ruta Ruta Norte"
        points={[{ x: 10.35, y: -68.15 }, { x: 10.42, y: -68.05 }]}
      />,
    );

    await waitFor(() => expect(instances[0].handlers["style.load"]).toHaveLength(1));
    expect(instances[0].sources["route-line"]).toBeUndefined();

    styleState.loaded = true;
    act(() => {
      instances[0].handlers["style.load"][0]();
    });

    await waitFor(() => expect(instances[0].sources["route-line"]).toBeDefined());
  });

  it("turns a Mapbox click into the route's {x, y} contract", async () => {
    const onPointSelect = vi.fn();
    render(
      <MapboxRouteMap label="Área del mapa para colocar una parada" points={[]} onPointSelect={onPointSelect} />,
    );

    await waitFor(() => expect(instances[0].handlers.click).toHaveLength(1));
    instances[0].handlers.click[0]({ lngLat: { lng: -68.123456, lat: 10.456789 } });

    expect(onPointSelect).toHaveBeenCalledWith({ x: 10.457, y: -68.123 });
  });

  it("places the stop at the map center from an accessible keyboard control", async () => {
    const onPointSelect = vi.fn();
    render(
      <MapboxRouteMap label="Área del mapa para colocar una parada" points={[]} onPointSelect={onPointSelect} />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Colocar parada en el centro del mapa" }));

    expect(onPointSelect).toHaveBeenCalledWith({ x: 10.35, y: -68.15 });
  });

  it("shows Spanish feedback when the public token is missing", async () => {
    delete process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;
    render(<MapboxRouteMap label="Mapa de la ruta Ruta Norte" points={[]} />);

    expect(await screen.findByRole("status")).toHaveTextContent(
      "El mapa no está disponible. Configura NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN.",
    );
    expect(instances).toHaveLength(0);
  });

  it("draws the computed road geometry instead of the straight line when provided", async () => {
    const roadGeometry: [number, number][] = [
      [-68.2, 10.3],
      [-68.19, 10.31],
      [-68.15, 10.35],
    ];
    render(
      <MapboxRouteMap
        label="Mapa de la ruta Ruta Norte"
        points={[{ x: 10.3, y: -68.2 }, { x: 10.35, y: -68.15 }]}
        routeGeometry={roadGeometry}
      />,
    );

    await waitFor(() => expect(instances[0].sources["route-line"]).toBeDefined());
    expect(instances[0].sources["route-line"].data.geometry.coordinates).toEqual(roadGeometry);
  });
});
