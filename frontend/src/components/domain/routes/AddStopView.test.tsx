import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import AddStopPage, * as addStopPageModule from "../../../app/routes/add-stop/page";
import { AddStopView } from "./AddStopView";
import { StopPicker } from "./StopPicker";

const EDIT_DRAFT_KEY = "wawa.route.edit-draft.r1";
const mapButton = () => screen.getByRole("button", { name: "Área del mapa para colocar una parada" });
const addButton = () => screen.getByRole("button", { name: "Añadir punto" });

interface MapLoaderProps {
  label: string;
  points: { x: number; y: number }[];
  selectedPoint?: { x: number; y: number } | null;
  onPointSelect?: (point: { x: number; y: number }) => void;
}

const { push, mapProps, toastSuccess } = vi.hoisted(() => ({
  push: vi.fn(),
  mapProps: [] as MapLoaderProps[],
  toastSuccess: vi.fn(),
}));

vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("@/components/providers/ToastProvider", () => ({
  useToast: () => ({
    success: toastSuccess,
    error: vi.fn(),
    info: vi.fn(),
    dismiss: vi.fn(),
  }),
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
vi.mock("./StopPicker", async (importOriginal) => {
  const actual = await importOriginal<typeof import("./StopPicker")>();
  return { ...actual, StopPicker: vi.fn(actual.StopPicker) };
});

const stopPicker = vi.mocked(StopPicker);

describe("AddStopView", () => {
  beforeEach(() => {
    sessionStorage.clear();
    push.mockReset();
    toastSuccess.mockReset();
    mapProps.length = 0;
    stopPicker.mockClear();
  });

  it("places a marker and updates the coordinate readouts when the Mapbox map is clicked", () => {
    render(<AddStopView />);

    expect(screen.queryByText("Parada colocada")).not.toBeInTheDocument();

    fireEvent.click(mapButton());

    expect(screen.getByRole("status", { name: "Parada colocada" })).toBeInTheDocument();
    expect(screen.getByRole("status", { name: "Coordenadas seleccionadas" })).toHaveTextContent("10,350");
    expect(screen.getByRole("status", { name: "Coordenadas seleccionadas" })).toHaveTextContent("-68,150");
    expect(screen.getByRole("status", { name: "Coordenadas seleccionadas" }))
      .toHaveAttribute("aria-live", "polite");
    expect(screen.getByRole("status", { name: "Coordenadas seleccionadas" }))
      .toHaveTextContent("Parada seleccionada en x 10,350 e y -68,150.");
    expect(addButton()).toBeEnabled();
  });

  it("renders the reusable stop picker with the create draft", () => {
    sessionStorage.setItem("wawa.route.draft", JSON.stringify({
      name: "Ruta norte",
      points: [{ x: 1, y: 2 }],
    }));

    render(<AddStopView />);

    expect(stopPicker).toHaveBeenCalled();
    expect(stopPicker.mock.calls.at(-1)?.[0]).toMatchObject({
      points: [{ x: 1, y: 2 }],
      selectedPoint: null,
      routeName: "Ruta norte",
    });

    fireEvent.click(mapButton());

    expect(stopPicker.mock.calls.at(-1)?.[0]).toMatchObject({
      points: [{ x: 1, y: 2 }],
      selectedPoint: { x: 10.35, y: -68.15 },
      routeName: "Ruta norte",
    });
  });

  it("appends the {x,y} point to the existing draft and returns to the form", () => {
    sessionStorage.setItem("wawa.route.draft", JSON.stringify({ name: "Ruta norte", points: [] }));
    render(<AddStopView />);

    fireEvent.click(mapButton());
    fireEvent.click(addButton());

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

    fireEvent.click(mapButton());
    fireEvent.click(addButton());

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

    fireEvent.click(mapButton());

    expect(mapProps.at(-1)?.points).toEqual([{ x: 1, y: 2 }]);
    expect(mapProps.at(-1)?.selectedPoint).toEqual({ x: 10.35, y: -68.15 });
  });

  it("explica por qué Añadir punto está deshabilitado hasta colocar el marcador", () => {
    render(<AddStopView />);
    const button = addButton();
    const help = screen.getByText("Coloca un marcador en el mapa para poder añadir el punto.");
    expect(button).toBeDisabled();
    const describedBy = button.getAttribute("aria-describedby");
    expect(describedBy).toBeTruthy();
    expect(document.getElementById(describedBy ?? "")).toBe(help);

    fireEvent.click(mapButton());

    expect(button).toBeEnabled();
    expect(button).not.toHaveAttribute("aria-describedby");
    expect(screen.queryByText("Coloca un marcador en el mapa para poder añadir el punto.")).not.toBeInTheDocument();
  });

  it("avisa con un toast antes de volver al formulario después de guardar la parada", () => {
    const order: string[] = [];
    toastSuccess.mockImplementation(() => { order.push("toast"); });
    push.mockImplementation(() => { order.push("navigate"); });
    sessionStorage.setItem("wawa.route.draft", JSON.stringify({ name: "Ruta norte", points: [] }));
    render(<AddStopView />);

    fireEvent.click(mapButton());
    fireEvent.click(addButton());

    expect(JSON.parse(sessionStorage.getItem("wawa.route.draft") ?? "{}")).toEqual({
      name: "Ruta norte",
      points: [{ x: 10.35, y: -68.15 }],
    });
    expect(order).toEqual(["toast", "navigate"]);
    expect(toastSuccess).toHaveBeenCalledWith("Parada añadida a la ruta.");
    expect(screen.getByRole("link", { name: "Volver al formulario" })).toHaveAttribute("href", "/routes/new");
  });

  it("nunca lee ni modifica un borrador de edición", () => {
    const editDraft = { name: "Ruta en edición", points: [{ x: 7, y: 8 }] };
    const rawEditDraft = JSON.stringify(editDraft);
    sessionStorage.setItem(EDIT_DRAFT_KEY, rawEditDraft);
    sessionStorage.setItem("wawa.route.draft", JSON.stringify({
      name: "Ruta creación",
      points: [{ x: 5, y: 6 }],
    }));

    render(<AddStopView />);

    expect(screen.getByText("Se añadirá a la ruta «Ruta creación».")).toBeInTheDocument();
    expect(mapProps.at(-1)?.points).toEqual([{ x: 5, y: 6 }]);

    fireEvent.click(mapButton());
    fireEvent.click(addButton());

    expect(sessionStorage.getItem(EDIT_DRAFT_KEY)).toBe(rawEditDraft);
    expect(JSON.parse(sessionStorage.getItem("wawa.route.draft") ?? "{}")).toEqual({
      name: "Ruta creación",
      points: [{ x: 5, y: 6 }, { x: 10.35, y: -68.15 }],
    });
    expect(push).toHaveBeenCalledWith("/routes/new");
  });
});

describe("AddStopPage", () => {
  beforeEach(() => {
    sessionStorage.clear();
    push.mockReset();
    toastSuccess.mockReset();
    mapProps.length = 0;
    stopPicker.mockClear();
  });

  it("renderiza sin searchParams ni datos asíncronos en la request", () => {
    render(<AddStopPage />);

    expect(screen.getByRole("heading", { name: "Añadir parada" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Volver al formulario" })).toHaveAttribute("href", "/routes/new");
  });

  it("no exporta una bandera para renderizar la página de forma dinámica", () => {
    expect(addStopPageModule).not.toHaveProperty("instant");
  });
});
