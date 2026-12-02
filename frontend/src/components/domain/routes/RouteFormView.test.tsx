import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AddStopView } from "./AddStopView";
import { RouteFormView } from "./RouteFormView";

const mocks = vi.hoisted(() => ({
  createRoute: vi.fn(),
  updateRoute: vi.fn(),
  useRoute: vi.fn(),
  push: vi.fn(),
  toastSuccess: vi.fn(),
  refetchRoute: vi.fn(),
  createState: { isError: false, isPending: false },
  updateState: { isError: false, isPending: false },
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
      onClick={() => onPointSelect?.({ x: 10.35, y: -68.15 })}
      type="button"
    />
  ),
}));

const STORAGE_KEY = "wawa.route.draft";
type Draft = { name?: string; points?: { x: number; y: number }[] };

function storedDraft(): Draft {
  return JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "{}") as Draft;
}

function seedDraft(name = "Ruta norte", points: Draft["points"] = [{ x: 10.35, y: -68.15 }]) {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ name, points }));
}

function loaded<T>(data: T) {
  return { data, isLoading: false, isError: false, refetch: mocks.refetchRoute };
}

const route = {
  id: "r1",
  name: "Ruta Norte",
  points: [{ x: 10.35, y: -68.15 }],
  isActive: true,
};

function placeCenterStop() {
  fireEvent.click(screen.getByRole("button", { name: "Área del mapa para colocar una parada" }));
  fireEvent.click(screen.getByRole("button", { name: "Añadir punto" }));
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
    Object.assign(mocks.createState, { isError: false, isPending: false });
    Object.assign(mocks.updateState, { isError: false, isPending: false });
    Object.defineProperty(document, "visibilityState", { configurable: true, value: "visible" });
  });

  it("creates from the stored draft using only backend keys and returns to the list", async () => {
    mocks.createRoute.mockImplementation((_payload: unknown, options: { onSuccess?: () => void }) => {
      options.onSuccess?.();
    });
    seedDraft();
    render(<RouteFormView />);
    await waitFor(() => expect(screen.getByDisplayValue("Ruta norte")).toBeInTheDocument());

    fireEvent.click(screen.getByRole("button", { name: "Guardar ruta" }));

    expect(mocks.createRoute).toHaveBeenCalledWith(
      { name: "Ruta norte", points: [{ x: 10.35, y: -68.15 }] },
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    );
    expect(mocks.updateRoute).not.toHaveBeenCalled();
    expect(mocks.push).toHaveBeenCalledWith("/routes");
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

  it("clears the create draft and returns to the list on cancel", async () => {
    seedDraft();
    render(<RouteFormView />);
    await waitFor(() => expect(screen.getByDisplayValue("Ruta norte")).toBeInTheDocument());

    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));

    expect(mocks.push).toHaveBeenCalledWith("/routes");
    expect(sessionStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it("keeps schema keys as monospaced metadata and does not render an isActive control", async () => {
    seedDraft();
    render(<RouteFormView />);
    await waitFor(() => expect(screen.getByDisplayValue("Ruta norte")).toBeInTheDocument());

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

  it("shows the stop added by AddStopView after the /routes/new page is restored", async () => {
    seedDraft("Ruta norte", []);
    const form = render(<RouteFormView />);
    await waitFor(() => expect(screen.getByDisplayValue("Ruta norte")).toBeInTheDocument());
    fireEvent.change(screen.getByLabelText("Nombre"), { target: { value: "Ruta Norte" } });
    expect(storedDraft()).toEqual({ name: "Ruta Norte", points: [] });

    const addStop = render(<AddStopView />);
    placeCenterStop();
    expect(mocks.push).toHaveBeenLastCalledWith("/routes/new");
    expect(storedDraft()).toEqual({ name: "Ruta Norte", points: [{ x: 10.35, y: -68.15 }] });

    fireEvent(window, new Event("pageshow"));

    await waitFor(() => expect(screen.getByLabelText("Coordenada x")).toHaveValue(10.35));
    expect(screen.getByLabelText("Coordenada y")).toHaveValue(-68.15);
    expect(screen.getByDisplayValue("Ruta Norte")).toBeInTheDocument();
    expect(storedDraft()).toEqual({ name: "Ruta Norte", points: [{ x: 10.35, y: -68.15 }] });

    addStop.unmount();
    form.unmount();
  });

  it("re-reads the draft when the page becomes visible again without overwriting it", async () => {
    seedDraft("Ruta norte", []);
    render(<RouteFormView />);
    await waitFor(() => expect(screen.getByDisplayValue("Ruta norte")).toBeInTheDocument());
    fireEvent.change(screen.getByLabelText("Nombre"), { target: { value: "Ruta Norte" } });

    const appended = { name: "Ruta Norte", points: [{ x: 1, y: 2 }] };
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(appended));
    fireEvent(document, new Event("visibilitychange"));

    await waitFor(() => expect(screen.getByLabelText("Coordenada x")).toHaveValue(1));
    expect(screen.getByLabelText("Coordenada y")).toHaveValue(2);
    expect(storedDraft()).toEqual(appended);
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

  it("muestra errores de nombre y coordenadas con resumen y aria-invalid", async () => {
    seedDraft("Ruta norte", [{ x: 10.35, y: -68.15 }]);
    render(<RouteFormView />);
    await waitFor(() => expect(screen.getByLabelText("Nombre")).toHaveValue("Ruta norte"));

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

  it("no muta ni guarda una coordenada rechazada en el borrador", async () => {
    const draft = { name: "Ruta norte", points: [{ x: 10.35, y: -68.15 }] };
    seedDraft(draft.name, draft.points);
    render(<RouteFormView />);
    await waitFor(() => expect(screen.getByLabelText("Coordenada x")).toHaveValue(10.35));

    fireEvent.change(screen.getByLabelText("Coordenada x"), { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar ruta" }));

    expect(storedDraft()).toEqual(draft);
    expect(mocks.createRoute).not.toHaveBeenCalled();
  });

  it("pide confirmación antes de eliminar una parada y permite cancelar", async () => {
    seedDraft("Ruta norte", [{ x: 1, y: 2 }, { x: 3, y: 4 }]);
    render(<RouteFormView />);
    await waitFor(() => expect(screen.getAllByLabelText("Coordenada x")).toHaveLength(2));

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
    expect(storedDraft().points).toEqual([{ x: 3, y: 4 }]);
    expect(mocks.createRoute).not.toHaveBeenCalled();
  });

  it("reintenta el guardado desde el aviso de error con los datos actuales", async () => {
    seedDraft("Ruta norte", [{ x: 1, y: 2 }]);
    mocks.createState.isError = true;
    render(<RouteFormView />);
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
    seedDraft("Ruta norte", [{ x: 1, y: 2 }]);
    const create = render(<RouteFormView />);
    await waitFor(() => expect(screen.getByDisplayValue("Ruta norte")).toBeInTheDocument());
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
