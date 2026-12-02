import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AddStopView } from "./AddStopView";
import { RouteFormView } from "./RouteFormView";

type Point = { x: number; y: number };

const mocks = vi.hoisted(() => ({
  createRoute: vi.fn(),
  updateRoute: vi.fn(),
  useRoute: vi.fn(),
  push: vi.fn(),
  toastSuccess: vi.fn(),
  refetchRoute: vi.fn(),
  createState: { isError: false, isPending: false },
  updateState: { isError: false, isPending: false },
  mapPoint: { x: 10.35, y: -68.15 } as { x: number; y: number },
}));

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: mocks.push }) }));
vi.mock("@/components/providers/ToastProvider", () => ({
  useToast: () => ({
    success: mocks.toastSuccess,
    error: vi.fn(),
    info: vi.fn(),
    dismiss: vi.fn(),
  }),
}));
vi.mock("@/hooks/routes/useRoutes", () => ({
  useCreateRoute: () => ({
    mutate: mocks.createRoute,
    isError: mocks.createState.isError,
    isPending: mocks.createState.isPending,
  }),
  useUpdateRoute: () => ({
    mutate: mocks.updateRoute,
    isError: mocks.updateState.isError,
    isPending: mocks.updateState.isPending,
  }),
  useRoute: mocks.useRoute,
}));
vi.mock("./MapboxRouteMapLoader", () => ({
  MapboxRouteMapLoader: ({ label, onPointSelect }: {
    label: string;
    onPointSelect?: (point: { x: number; y: number }) => void;
  }) => (
    <button
      aria-label={label}
      onClick={() => onPointSelect?.(mocks.mapPoint)}
      type="button"
    />
  ),
}));

const STORAGE_KEY = "wawa.route.draft";
const DEFAULT_POINT: Point = { x: 10.35, y: -68.15 };

function loaded<T>(data: T) {
  return { data, isLoading: false, isError: false, refetch: mocks.refetchRoute };
}

const route = {
  id: "r1",
  name: "Ruta Norte",
  points: [{ x: 10.35, y: -68.15 }],
  isActive: true,
};

function openStopPicker() {
  fireEvent.click(screen.getByRole("button", { name: "+ Añadir parada" }));
  return screen.getByRole("region", { name: "Selector de paradas" });
}

function placeCenterStop(point: Point = DEFAULT_POINT) {
  mocks.mapPoint = point;
  fireEvent.click(screen.getByRole("button", { name: "Área del mapa para colocar una parada" }));
  fireEvent.click(screen.getByRole("button", { name: "Añadir punto" }));
}

function fillCreateForm(name?: string, points: Point[] = [DEFAULT_POINT]) {
  if (name !== undefined) {
    fireEvent.change(screen.getByLabelText("Nombre"), { target: { value: name } });
  }
  for (const point of points) {
    openStopPicker();
    placeCenterStop(point);
  }
}

async function expectNoStorageAccess(run: () => void | Promise<void>) {
  const storagePrototype = window.Storage.prototype;
  const spies = [
    vi.spyOn(storagePrototype, "getItem"),
    vi.spyOn(storagePrototype, "setItem"),
    vi.spyOn(storagePrototype, "removeItem"),
    vi.spyOn(storagePrototype, "clear"),
    vi.spyOn(storagePrototype, "key"),
  ];

  try {
    await run();
    const calls: unknown[][] = [];
    for (const spy of spies) {
      calls.push(...(spy.mock.calls as unknown as unknown[][]));
    }
    expect(calls).toEqual([]);
  } finally {
    for (const spy of spies) {
      spy.mockRestore();
    }
  }
}

function dataTransferStub() {
  let data = "";
  return {
    setData: vi.fn((_format: string, value: string) => {
      data = value;
    }),
    getData: vi.fn(() => data),
  };
}

function dragStop(from: HTMLElement, to: HTMLElement, transfer = dataTransferStub()) {
  const eventInit = { dataTransfer: transfer as unknown as DataTransfer };
  fireEvent.dragStart(from, eventInit);
  fireEvent.dragOver(to, eventInit);
  fireEvent.drop(to, eventInit);
  fireEvent.dragEnd(from, eventInit);
  return transfer;
}

describe("RouteFormView", () => {
  beforeEach(() => {
    sessionStorage.clear();
    mocks.createRoute.mockReset();
    mocks.updateRoute.mockReset();
    mocks.useRoute.mockReset();
    mocks.push.mockReset();
    mocks.toastSuccess.mockReset();
    mocks.refetchRoute.mockReset();
    mocks.useRoute.mockReturnValue(loaded(undefined));
    mocks.mapPoint = DEFAULT_POINT;
    Object.assign(mocks.createState, { isError: false, isPending: false });
    Object.assign(mocks.updateState, { isError: false, isPending: false });
    Object.defineProperty(document, "visibilityState", { configurable: true, value: "visible" });
  });

  it("creates a route from form fields using only backend keys and returns to the list", async () => {
    mocks.createRoute.mockImplementation((_payload: unknown, options: { onSuccess?: () => void }) => {
      options.onSuccess?.();
    });

    await expectNoStorageAccess(() => {
      render(<RouteFormView />);
      fillCreateForm("Ruta norte", [{ x: 10.35, y: -68.15 }]);
      expect(screen.getByDisplayValue("Ruta norte")).toBeInTheDocument();

      fireEvent.click(screen.getByRole("button", { name: "Guardar ruta" }));

      expect(mocks.createRoute).toHaveBeenCalledWith(
        { name: "Ruta norte", points: [{ x: 10.35, y: -68.15 }] },
        expect.objectContaining({ onSuccess: expect.any(Function) }),
      );
      expect(mocks.updateRoute).not.toHaveBeenCalled();
      expect(mocks.push).toHaveBeenCalledWith("/routes");
    });
  });

  it("shows the first added stop immediately in create mode without a storage round trip", () => {
    render(<RouteFormView />);

    fireEvent.click(screen.getByRole("button", { name: "+ Añadir parada" }));
    placeCenterStop();

    expect(screen.getByRole("button", { name: "Eliminar parada 1" })).toBeInTheDocument();
    expect(sessionStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it("does not create a route without a name", async () => {
    render(<RouteFormView />);
    await waitFor(() => expect(screen.getByLabelText("Nombre")).toHaveValue(""));

    fireEvent.click(screen.getByRole("button", { name: "Guardar ruta" }));

    expect(screen.getByText("El nombre de la ruta es obligatorio.")).toBeInTheDocument();
    expect(mocks.createRoute).not.toHaveBeenCalled();
    expect(mocks.push).not.toHaveBeenCalled();
  });

  it("returns to the list on cancel in create mode without storing anything", async () => {
    await expectNoStorageAccess(() => {
      render(<RouteFormView />);
      fillCreateForm("Ruta norte", [{ x: 1, y: 2 }]);

      fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));

      expect(mocks.push).toHaveBeenCalledWith("/routes");
    });
  });

  it("keeps schema keys as monospaced metadata and does not render an isActive control", () => {
    render(<RouteFormView />);
    fillCreateForm("Ruta norte");

    for (const key of ["name", "points", "x", "y"]) {
      expect(screen.getByText(key)).toHaveClass("font-wawa-mono");
    }
    expect(document.querySelector('section[aria-label="points"]')).toBeNull();
    expect(screen.queryByLabelText("Activo")).not.toBeInTheDocument();
  });

  it("shows Spanish feedback while creating and when creation fails", () => {
    mocks.createState.isPending = true;
    const pending = render(<RouteFormView />);
    expect(screen.getByRole("button", { name: "Guardar ruta" })).toBeDisabled();
    expect(screen.getByRole("status")).toHaveTextContent("Guardando ruta…");
    pending.unmount();

    mocks.createState.isPending = false;
    mocks.createState.isError = true;
    render(<RouteFormView />);
    expect(screen.getByRole("alert")).toHaveTextContent("No se pudo guardar la ruta.");
  });

  it("keeps its in-memory stops when AddStopView writes a draft and the page is restored", async () => {
    const form = render(<RouteFormView />);
    fillCreateForm("Ruta norte", [DEFAULT_POINT]);
    fireEvent.change(screen.getByLabelText("Nombre"), { target: { value: "Ruta Norte" } });

    const addStop = render(<AddStopView />);
    placeCenterStop({ x: 7, y: 8 });
    expect(mocks.push).toHaveBeenLastCalledWith("/routes/new");
    expect(mocks.toastSuccess).toHaveBeenCalledWith("Parada añadida a la ruta.");

    await expectNoStorageAccess(() => {
      fireEvent(window, new Event("pageshow"));

      expect(screen.getByDisplayValue("Ruta Norte")).toBeInTheDocument();
      expect(screen.getAllByLabelText("Coordenada x")).toHaveLength(1);
      expect(screen.getByLabelText("Coordenada x")).toHaveValue(10.35);
      expect(screen.getByLabelText("Coordenada y")).toHaveValue(-68.15);
    });

    addStop.unmount();
    form.unmount();
  });

  it("ignores visibility changes and does not read browser storage in create mode", async () => {
    render(<RouteFormView />);
    fillCreateForm("Ruta norte", [{ x: 1, y: 2 }]);
    fireEvent.change(screen.getByLabelText("Nombre"), { target: { value: "Ruta Norte" } });

    await expectNoStorageAccess(() => {
      fireEvent(document, new Event("visibilitychange"));

      expect(screen.getByDisplayValue("Ruta Norte")).toBeInTheDocument();
      expect(screen.getByLabelText("Coordenada x")).toHaveValue(1);
      expect(screen.getByLabelText("Coordenada y")).toHaveValue(2);
    });
  });

  it("seeds the form with useRoute when an id is present and saves through useUpdateRoute", async () => {
    mocks.useRoute.mockReturnValue(loaded(route));
    mocks.updateRoute.mockImplementation((_variables: unknown, options: { onSuccess?: () => void }) => {
      options.onSuccess?.();
    });
    render(<RouteFormView id="r1" />);
    await waitFor(() => expect(screen.getByDisplayValue("Ruta Norte")).toBeInTheDocument());

    expect(mocks.useRoute).toHaveBeenCalledWith("r1");
    expect(screen.getByRole("dialog", { name: "Editar ruta" })).toBeInTheDocument();
    expect(screen.getByLabelText("Coordenada x")).toHaveValue(10.35);
    expect(screen.getByRole("button", { name: "Guardar cambios" })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Nombre"), { target: { value: "Ruta Norte Actualizada" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));

    expect(mocks.updateRoute).toHaveBeenCalledWith(
      { id: "r1", payload: { name: "Ruta Norte Actualizada", points: [{ x: 10.35, y: -68.15 }] } },
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    );
    expect(mocks.createRoute).not.toHaveBeenCalled();
    expect(mocks.push).toHaveBeenCalledWith("/routes/r1");
    expect(sessionStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it("shows Spanish query and mutation feedback while editing", async () => {
    mocks.useRoute.mockReturnValue({ data: undefined, isLoading: true, isError: false });
    const loading = render(<RouteFormView id="r1" />);
    expect(screen.getByRole("status")).toHaveTextContent("Cargando ruta…");
    loading.unmount();

    mocks.useRoute.mockReturnValue({ data: undefined, isLoading: false, isError: true });
    const failedQuery = render(<RouteFormView id="r1" />);
    expect(screen.getByRole("alert")).toHaveTextContent("No se pudo cargar la ruta.");
    failedQuery.unmount();

    mocks.useRoute.mockReturnValue(loaded(route));
    mocks.updateState.isPending = true;
    const pending = render(<RouteFormView id="r1" />);
    await waitFor(() => expect(screen.getByDisplayValue("Ruta Norte")).toBeInTheDocument());
    expect(screen.getByRole("button", { name: "Guardar cambios" })).toBeDisabled();
    expect(screen.getByRole("status")).toHaveTextContent("Guardando ruta…");
    pending.unmount();

    mocks.updateState.isPending = false;
    mocks.updateState.isError = true;
    render(<RouteFormView id="r1" />);
    await waitFor(() => expect(screen.getByDisplayValue("Ruta Norte")).toBeInTheDocument());
    expect(screen.getByRole("alert")).toHaveTextContent("No se pudo guardar la ruta.");
  });

  it("muestra errores de nombre y coordenadas con resumen y aria-invalid", () => {
    render(<RouteFormView />);
    fillCreateForm("Ruta norte", [DEFAULT_POINT]);

    fireEvent.change(screen.getByLabelText("Nombre"), { target: { value: "   " } });
    fireEvent.change(screen.getByLabelText("Coordenada x"), { target: { value: "" } });
    fireEvent.change(screen.getByLabelText("Coordenada y"), { target: { value: "1e309" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar ruta" }));

    expect(screen.getByText("El nombre de la ruta es obligatorio.")).toBeInTheDocument();
    expect(screen.getByText("La coordenada x de la parada 1 es obligatoria.")).toBeInTheDocument();
    expect(screen.getByText("La coordenada y de la parada 1 es obligatoria.")).toBeInTheDocument();
    expect(screen.getByLabelText("Coordenada x")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Coordenada y")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("link", { name: /Nombre: El nombre de la ruta es obligatorio/ }))
      .toHaveAttribute("href", "#name");
    expect(screen.getByRole("link", { name: /Coordenada x de la parada 1: La coordenada x de la parada 1 es obligatoria/ }))
      .toHaveAttribute("href", "#point-0-x");
    expect(mocks.createRoute).not.toHaveBeenCalled();
    expect(mocks.push).not.toHaveBeenCalled();
  });

  it("no guarda ni escribe almacenamiento con una coordenada rechazada", async () => {
    await expectNoStorageAccess(() => {
      render(<RouteFormView />);
      fillCreateForm("Ruta norte", [DEFAULT_POINT]);

      fireEvent.change(screen.getByLabelText("Coordenada x"), { target: { value: "" } });
      fireEvent.click(screen.getByRole("button", { name: "Guardar ruta" }));

      expect((screen.getByLabelText("Coordenada x") as HTMLInputElement).value).toBe("");
      expect(screen.getByLabelText("Coordenada y")).toHaveValue(-68.15);
      expect(screen.getByText("La coordenada x de la parada 1 es obligatoria.")).toBeInTheDocument();
      expect(mocks.createRoute).not.toHaveBeenCalled();
    });
  });

  it("pide confirmación antes de eliminar una parada y permite cancelar", async () => {
    render(<RouteFormView />);
    fillCreateForm("Ruta norte", [{ x: 1, y: 2 }, { x: 3, y: 4 }]);

    fireEvent.click(screen.getByRole("button", { name: "Eliminar parada 1" }));

    expect(screen.getAllByLabelText("Coordenada x")).toHaveLength(2);
    const confirmation = screen.getByRole("alert", { name: "Confirmación para eliminar la parada 1" });
    expect(confirmation).toHaveTextContent("¿Eliminar esta parada?");
    fireEvent.click(within(confirmation).getByRole("button", { name: "Cancelar" }));
    expect(screen.queryByText("¿Eliminar esta parada?")).not.toBeInTheDocument();
    expect(screen.getAllByLabelText("Coordenada x")).toHaveLength(2);

    fireEvent.click(screen.getByRole("button", { name: "Eliminar parada 1" }));
    fireEvent.click(within(screen.getByRole("alert", { name: "Confirmación para eliminar la parada 1" }))
      .getByRole("button", { name: "Confirmar" }));

    await waitFor(() => expect(screen.getAllByLabelText("Coordenada x")).toHaveLength(1));
    expect(screen.getByLabelText("Coordenada x")).toHaveValue(3);

    fireEvent.click(screen.getByRole("button", { name: "Guardar ruta" }));
    expect(mocks.createRoute).toHaveBeenCalledWith(
      { name: "Ruta norte", points: [{ x: 3, y: 4 }] },
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    );
  });

  it("reintenta el guardado desde el aviso de error con los datos actuales", async () => {
    mocks.createState.isError = true;
    render(<RouteFormView />);
    fillCreateForm("Ruta norte", [{ x: 1, y: 2 }]);
    await waitFor(() => expect(screen.getByDisplayValue("Ruta norte")).toBeInTheDocument());

    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(mocks.createRoute).toHaveBeenCalledWith(
      { name: "Ruta norte", points: [{ x: 1, y: 2 }] },
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    );
  });

  it("muestra el aviso de éxito antes de navegar al crear y al actualizar", async () => {
    const order: string[] = [];
    mocks.toastSuccess.mockImplementation(() => { order.push("toast"); });
    mocks.push.mockImplementation(() => { order.push("navigate"); });
    mocks.createRoute.mockImplementation((_payload: unknown, options: { onSuccess?: () => void }) => {
      options.onSuccess?.();
    });
    const create = render(<RouteFormView />);
    fillCreateForm("Ruta norte", [{ x: 1, y: 2 }]);
    expect(screen.getByDisplayValue("Ruta norte")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Guardar ruta" }));
    expect(order).toEqual(["toast", "navigate"]);
    expect(mocks.toastSuccess).toHaveBeenCalledWith("Ruta creada correctamente.");
    create.unmount();

    order.length = 0;
    mocks.useRoute.mockReturnValue(loaded(route));
    mocks.updateRoute.mockImplementation((_variables: unknown, options: { onSuccess?: () => void }) => {
      options.onSuccess?.();
    });
    const edit = render(<RouteFormView id="r1" />);
    await waitFor(() => expect(screen.getByDisplayValue("Ruta Norte")).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));
    expect(order).toEqual(["toast", "navigate"]);
    expect(mocks.toastSuccess).toHaveBeenLastCalledWith("Ruta actualizada correctamente.");
    edit.unmount();
  });

  it("abre el selector desde el botón inline de añadir parada en creación", () => {
    render(<RouteFormView />);
    const addButton = screen.getByRole("button", { name: "+ Añadir parada" });

    expect(addButton).toHaveAttribute("aria-controls", "route-stop-picker");
    expect(addButton).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("link", { name: "+ Añadir parada" })).not.toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Selector de paradas" })).not.toBeInTheDocument();

    fireEvent.click(addButton);

    expect(screen.getByRole("region", { name: "Selector de paradas" })).toBeInTheDocument();
    expect(addButton).toHaveAttribute("aria-expanded", "true");
  });

  it("muestra el selector en edición y envía la parada añadida en un único PATCH", async () => {
    mocks.useRoute.mockReturnValue(loaded({
      ...route,
      points: [{ x: 1, y: 2 }, { x: 3, y: 4 }],
    }));
    render(<RouteFormView id="r1" />);
    await waitFor(() => expect(screen.getAllByLabelText("Coordenada x")).toHaveLength(2));
    expect(screen.queryByRole("link", { name: "+ Añadir parada" })).not.toBeInTheDocument();

    const picker = openStopPicker();
    expect(picker).toBeInTheDocument();
    placeCenterStop();

    expect(screen.queryByRole("region", { name: "Selector de paradas" })).not.toBeInTheDocument();
    await waitFor(() => expect(screen.getAllByLabelText("Coordenada x")).toHaveLength(3));
    expect(screen.getAllByLabelText("Coordenada x")[2]).toHaveValue(10.35);
    expect(screen.getAllByLabelText("Coordenada y")[2]).toHaveValue(-68.15);

    fireEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));

    expect(mocks.updateRoute).toHaveBeenCalledTimes(1);
    expect(mocks.createRoute).not.toHaveBeenCalled();
    expect(mocks.updateRoute).toHaveBeenCalledWith(
      {
        id: "r1",
        payload: {
          name: "Ruta Norte",
          points: [{ x: 1, y: 2 }, { x: 3, y: 4 }, { x: 10.35, y: -68.15 }],
        },
      },
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    );
  });

  it("cierra el selector al cancelar sin añadir ninguna parada", async () => {
    mocks.useRoute.mockReturnValue(loaded(route));
    render(<RouteFormView id="r1" />);
    await waitFor(() => expect(screen.getByLabelText("Coordenada x")).toHaveValue(10.35));

    const picker = openStopPicker();
    fireEvent.click(screen.getByRole("button", { name: "Área del mapa para colocar una parada" }));
    expect(screen.getByText("Se añadirá a la ruta «Ruta Norte».")).toBeInTheDocument();
    fireEvent.click(within(picker).getByRole("button", { name: "Cancelar" }));

    expect(screen.queryByRole("region", { name: "Selector de paradas" })).not.toBeInTheDocument();
    expect(screen.getAllByLabelText("Coordenada x")).toHaveLength(1);

    fireEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));
    const [variables] = mocks.updateRoute.mock.calls[0] as [
      { id: string; payload: { name: string; points: { x: number; y: number }[] } },
    ];
    expect(variables.payload.points).toEqual([{ x: 10.35, y: -68.15 }]);
  });

  it("permite añadir una parada después de ver el error de cero paradas", async () => {
    mocks.useRoute.mockReturnValue(loaded({ ...route, points: [] }));
    render(<RouteFormView id="r1" />);
    await waitFor(() => expect(screen.getByDisplayValue("Ruta Norte")).toBeInTheDocument());

    fireEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));
    expect(screen.getByRole("alert")).toHaveTextContent("La ruta debe tener al menos una parada.");

    openStopPicker();
    placeCenterStop();

    await waitFor(() => expect(screen.getByLabelText("Coordenada x")).toHaveValue(10.35));
    expect(screen.queryByText("La ruta debe tener al menos una parada.")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));
    expect(mocks.updateRoute).toHaveBeenCalledWith(
      {
        id: "r1",
        payload: { name: "Ruta Norte", points: [{ x: 10.35, y: -68.15 }] },
      },
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    );
  });

  it("edita sin acceder a sessionStorage ni a localStorage", async () => {
    await expectNoStorageAccess(async () => {
      mocks.useRoute.mockReturnValue(loaded({
        ...route,
        points: [{ x: 1, y: 2 }, { x: 3, y: 4 }],
      }));
      render(<RouteFormView id="r1" />);
      await waitFor(() => expect(screen.getAllByLabelText("Coordenada x")).toHaveLength(2));

      fireEvent.change(screen.getByLabelText("Nombre"), { target: { value: "Ruta local" } });
      fireEvent.change(screen.getAllByLabelText("Coordenada x")[0], { target: { value: "12.5" } });
      const editStops = screen.getAllByRole("listitem");
      dragStop(editStops[0], editStops[1]);
      openStopPicker();
      placeCenterStop();
      fireEvent.click(screen.getByRole("button", { name: "Eliminar parada 1" }));
      fireEvent.click(within(screen.getByRole("alert", { name: "Confirmación para eliminar la parada 1" }))
        .getByRole("button", { name: "Confirmar" }));
      fireEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));
      fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    });

    expect(sessionStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(sessionStorage.getItem("wawa.route.edit-draft.r1")).toBeNull();
  });

  it("pide confirmación en edición y excluye la parada eliminada del PATCH", async () => {
    mocks.useRoute.mockReturnValue(loaded({
      ...route,
      points: [{ x: 1, y: 2 }, { x: 3, y: 4 }],
    }));
    render(<RouteFormView id="r1" />);
    await waitFor(() => expect(screen.getAllByLabelText("Coordenada x")).toHaveLength(2));

    fireEvent.click(screen.getByRole("button", { name: "Eliminar parada 1" }));
    const confirmation = screen.getByRole("alert", { name: "Confirmación para eliminar la parada 1" });
    expect(confirmation).toHaveTextContent("¿Eliminar esta parada?");
    fireEvent.click(within(confirmation).getByRole("button", { name: "Confirmar" }));

    await waitFor(() => expect(screen.getAllByLabelText("Coordenada x")).toHaveLength(1));
    expect(screen.getByLabelText("Coordenada x")).toHaveValue(3);

    fireEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));

    expect(mocks.updateRoute).toHaveBeenCalledTimes(1);
    const [variables] = mocks.updateRoute.mock.calls[0] as [{
      id: string;
      payload: { name: string; points: { x: number; y: number }[] };
    }];
    expect(variables).toEqual({
      id: "r1",
      payload: { name: "Ruta Norte", points: [{ x: 3, y: 4 }] },
    });
    expect(variables.payload.points).not.toContainEqual({ x: 1, y: 2 });
  });

  it("impide guardar sin paradas y enlaza el error con la sección de paradas", async () => {
    mocks.useRoute.mockReturnValue(loaded({ ...route, points: [] }));
    render(<RouteFormView id="r1" />);
    await waitFor(() => expect(screen.getByDisplayValue("Ruta Norte")).toBeInTheDocument());
    expect(screen.getByText("Todavía no hay paradas. Añade la primera desde el mapa.")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));

    const message = "La ruta debe tener al menos una parada.";
    expect(screen.getByRole("alert")).toHaveTextContent(message);
    const errorLink = screen.getByRole("link", { name: `Paradas: ${message}` });
    expect(errorLink).toHaveAttribute("href", "#points");
    fireEvent.click(errorLink);
    expect(document.getElementById("points")).toHaveFocus();
    expect(mocks.updateRoute).not.toHaveBeenCalled();
  });

  it("arrastra una parada y guarda el nuevo orden al crear la ruta", () => {
    render(<RouteFormView />);
    fillCreateForm("Ruta norte", [{ x: 1, y: 2 }, { x: 3, y: 4 }, { x: 5, y: 6 }]);
    expect(screen.getAllByRole("listitem")).toHaveLength(3);

    const stops = screen.getAllByRole("listitem");
    const transfer = dataTransferStub();
    fireEvent.dragStart(stops[0], { dataTransfer: transfer as unknown as DataTransfer });
    expect(transfer.setData).toHaveBeenCalledWith("text/plain", "0");
    expect(fireEvent.dragOver(stops[2], { dataTransfer: transfer as unknown as DataTransfer })).toBe(false);
    expect(stops[2]).toHaveClass("border-brand-primary", "bg-brand-tint");

    fireEvent.drop(stops[2], { dataTransfer: transfer as unknown as DataTransfer });
    fireEvent.dragEnd(stops[0], { dataTransfer: transfer as unknown as DataTransfer });

    expect(screen.getAllByRole("listitem").some((item) => item.classList.contains("bg-brand-tint"))).toBe(false);
    expect(document.querySelector('[aria-live="polite"]')).toHaveTextContent("Parada movida a la posición 3.");
    expect(screen.getAllByLabelText("Coordenada x").map((input) => (input as HTMLInputElement).value))
      .toEqual(["3", "5", "1"]);

    fireEvent.click(screen.getByRole("button", { name: "Guardar ruta" }));

    expect(mocks.createRoute).toHaveBeenCalledWith(
      { name: "Ruta norte", points: [{ x: 3, y: 4 }, { x: 5, y: 6 }, { x: 1, y: 2 }] },
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    );
  });

  it("arrastra una parada y guarda el nuevo orden al editar la ruta", async () => {
    mocks.useRoute.mockReturnValue(loaded({
      ...route,
      points: [{ x: 1, y: 2 }, { x: 3, y: 4 }, { x: 5, y: 6 }],
    }));
    render(<RouteFormView id="r1" />);
    await waitFor(() => expect(screen.getAllByRole("listitem")).toHaveLength(3));

    const stops = screen.getAllByRole("listitem");
    dragStop(stops[2], stops[0]);

    expect(document.querySelector('[aria-live="polite"]')).toHaveTextContent("Parada movida a la posición 1.");
    fireEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));

    expect(mocks.updateRoute).toHaveBeenCalledWith(
      {
        id: "r1",
        payload: { name: "Ruta Norte", points: [{ x: 5, y: 6 }, { x: 1, y: 2 }, { x: 3, y: 4 }] },
      },
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    );
    expect(sessionStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it("mueve paradas con los botones de teclado y deshabilita los extremos", () => {
    render(<RouteFormView />);
    fillCreateForm("Ruta norte", [{ x: 1, y: 2 }, { x: 3, y: 4 }, { x: 5, y: 6 }]);

    expect(screen.getByRole("button", { name: "Subir parada 1" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Bajar parada 3" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Bajar parada 1" })).toBeEnabled();

    fireEvent.click(screen.getByRole("button", { name: "Bajar parada 1" }));

    expect(screen.getAllByLabelText("Coordenada x").map((input) => (input as HTMLInputElement).value))
      .toEqual(["3", "1", "5"]);
    expect(document.querySelector('[aria-live="polite"]')).toHaveTextContent("Parada movida a la posición 2.");

    fireEvent.click(screen.getByRole("button", { name: "Guardar ruta" }));
    expect(mocks.createRoute).toHaveBeenCalledWith(
      { name: "Ruta norte", points: [{ x: 3, y: 4 }, { x: 1, y: 2 }, { x: 5, y: 6 }] },
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    );
  });

  it("reubica los valores sin normalizar y los errores de coordenadas al mover una parada", () => {
    render(<RouteFormView />);
    fillCreateForm("Ruta norte", [{ x: 1, y: 2 }, { x: 3, y: 4 }, { x: 5, y: 6 }]);

    const inputs = screen.getAllByLabelText("Coordenada x");
    fireEvent.change(inputs[0], { target: { value: "1.10" } });
    fireEvent.change(inputs[1], { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar ruta" }));

    expect(screen.getByText("La coordenada x de la parada 2 es obligatoria.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Coordenada x de la parada 2/ }))
      .toHaveAttribute("href", "#point-1-x");

    fireEvent.click(screen.getByRole("button", { name: "Subir parada 2" }));

    const moved = screen.getAllByLabelText("Coordenada x") as HTMLInputElement[];
    expect(moved[0].value).toBe("");
    expect(moved[1].value).toBe("1.10");
    expect(moved[0]).toHaveAttribute("aria-invalid", "true");
    expect(screen.queryByText("La coordenada x de la parada 2 es obligatoria.")).not.toBeInTheDocument();
    expect(screen.getByText("La coordenada x de la parada 1 es obligatoria.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Coordenada x de la parada 1: La coordenada x de la parada 1 es obligatoria/ }))
      .toHaveAttribute("href", "#point-0-x");

    fireEvent.change(screen.getAllByLabelText("Coordenada x")[0], { target: { value: "3" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar ruta" }));
    expect(mocks.createRoute).toHaveBeenCalledWith(
      { name: "Ruta norte", points: [{ x: 3, y: 4 }, { x: 1.1, y: 2 }, { x: 5, y: 6 }] },
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    );
  });

  it("descarta una confirmación pendiente al reordenar y elimina la parada en su nueva posición", () => {
    render(<RouteFormView />);
    fillCreateForm("Ruta norte", [{ x: 1, y: 2 }, { x: 3, y: 4 }, { x: 5, y: 6 }]);

    fireEvent.click(screen.getByRole("button", { name: "Eliminar parada 1" }));
    expect(screen.getByText("¿Eliminar esta parada?")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Bajar parada 1" }));

    expect(screen.queryByText("¿Eliminar esta parada?")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Eliminar parada 2" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Eliminar parada 2" }));
    fireEvent.click(within(screen.getByRole("alert", { name: "Confirmación para eliminar la parada 2" }))
      .getByRole("button", { name: "Confirmar" }));

    expect(screen.getAllByLabelText("Coordenada x")).toHaveLength(2);
    expect(screen.getAllByLabelText("Coordenada x").map((input) => (input as HTMLInputElement).value))
      .toEqual(["3", "5"]);
  });

  it("limpia el destino resaltado al terminar el arrastre sin reordenar", () => {
    render(<RouteFormView />);
    fillCreateForm("Ruta norte", [{ x: 1, y: 2 }, { x: 3, y: 4 }]);

    const stops = screen.getAllByRole("listitem");
    const transfer = dataTransferStub();
    fireEvent.dragStart(stops[0], { dataTransfer: transfer as unknown as DataTransfer });
    fireEvent.dragOver(stops[1], { dataTransfer: transfer as unknown as DataTransfer });
    expect(stops[1]).toHaveClass("bg-brand-tint");
    fireEvent.dragEnd(stops[0], { dataTransfer: transfer as unknown as DataTransfer });

    expect(screen.getAllByRole("listitem").some((item) => item.classList.contains("bg-brand-tint"))).toBe(false);
    expect(screen.getAllByLabelText("Coordenada x").map((input) => (input as HTMLInputElement).value))
      .toEqual(["1", "3"]);
    expect(document.querySelector('[aria-live="polite"]')).toHaveTextContent("");

    fireEvent.click(screen.getByRole("button", { name: "Guardar ruta" }));
    expect(mocks.createRoute).toHaveBeenCalledWith(
      { name: "Ruta norte", points: [{ x: 1, y: 2 }, { x: 3, y: 4 }] },
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    );
  });

  it("permite reintentar la carga fallida de la ruta", async () => {
    mocks.useRoute.mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
      refetch: mocks.refetchRoute,
    });
    render(<RouteFormView id="r1" />);

    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(mocks.refetchRoute).toHaveBeenCalledOnce();
  });
});
