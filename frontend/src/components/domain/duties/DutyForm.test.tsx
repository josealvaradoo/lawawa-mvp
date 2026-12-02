import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { DriverView } from "@/lib/driver/driver.type";
import type { DutyPayload, DutyView } from "@/lib/duty/duty.type";
import { HttpError } from "@/lib/http";
import type { RouteView } from "@/lib/route/route.type";
import type { VehicleView } from "@/lib/vehicle/vehicle.type";
import { DutyForm } from "./DutyForm";

const mocks = vi.hoisted(() => ({
  useAllRoutes: vi.fn(),
  useAllVehicles: vi.fn(),
  useAllDrivers: vi.fn(),
  useAllDuties: vi.fn(),
  useDuty: vi.fn(),
  useCreateDuty: vi.fn(),
  useUpdateDuty: vi.fn(),
  toastSuccess: vi.fn(),
  toastError: vi.fn(),
}));

vi.mock("@/hooks/routes/useRoutes", () => ({ useAllRoutes: mocks.useAllRoutes }));
vi.mock("@/hooks/vehicles/useVehicles", () => ({ useAllVehicles: mocks.useAllVehicles }));
vi.mock("@/hooks/drivers/useDrivers", () => ({ useAllDrivers: mocks.useAllDrivers }));
vi.mock("@/hooks/duties/useDuties", () => ({
  useAllDuties: mocks.useAllDuties,
  useDuty: mocks.useDuty,
  useCreateDuty: mocks.useCreateDuty,
  useUpdateDuty: mocks.useUpdateDuty,
}));
vi.mock("@/components/providers/ToastProvider", () => ({
  useToast: () => ({ success: mocks.toastSuccess, error: mocks.toastError, info: vi.fn(), dismiss: vi.fn() }),
}));

const routeId = "507f1f77bcf86cd799439013";
const vehicleId = "507f1f77bcf86cd799439012";
const driverId = "507f1f77bcf86cd799439011";
const dutyId = "d7";
const startAt = "2026-05-23T08:00";
const endAt = "2026-05-23T10:00";
const payload: DutyPayload = { routeId, vehicleId, driverId, startAt, endAt };

const routes: RouteView[] = [
  { id: routeId, name: "Ruta Norte", points: [{ x: 1, y: 2 }], isActive: true },
];
const vehicles: VehicleView[] = [{
  id: vehicleId,
  name: "Kangoo",
  brand: "Renault",
  model: "Kangoo",
  plate: "ABC-123",
  maxPassengers: 18,
  color: "Blanco",
  isActive: true,
}];
const drivers: DriverView[] = [{
  id: driverId,
  firstName: "Carlos",
  lastName: "Ramírez",
  birthdate: "1990-01-01",
  dni: "V-12345678",
  email: "carlos@empresa.com",
  phoneNumber: "+58 412 000 0000",
  isActive: true,
}];

const created: DutyView = {
  id: dutyId,
  routeId,
  vehicleId,
  driverId,
  routeName: "Ruta Norte",
  vehicleName: "Kangoo 01",
  driverName: "Carlos Ramírez",
  startAt: startAt + ":00.000Z",
  endAt: endAt + ":00.000Z",
  isActive: true,
};

type Mutate = (variables: DutyPayload | { id: string; payload: Partial<DutyPayload> }) => Promise<DutyView>;

function mockQuery<T>(data: T) {
  return { data, isPending: false, isError: false };
}

function mockMutation(mutateAsync: Mutate, isPending = false, isError = false) {
  return { mutateAsync, isPending, isError };
}

function renderForm(id?: string) {
  const onCancel = vi.fn();
  const onSaved = vi.fn<(duty: DutyView) => void>();
  const view = render(<DutyForm id={id} onCancel={onCancel} onSaved={onSaved} />);
  return { ...view, onCancel, onSaved };
}

async function fillForm(user: ReturnType<typeof userEvent.setup>) {
  await user.selectOptions(screen.getByLabelText("Ruta"), routeId);
  await user.selectOptions(screen.getByLabelText("Vehículo"), vehicleId);
  await user.selectOptions(screen.getByLabelText("Conductor"), driverId);
  fireEvent.change(screen.getByLabelText("Inicio del turno"), { target: { value: startAt } });
  fireEvent.change(screen.getByLabelText("Fin del turno"), { target: { value: endAt } });
}

function conflict(resource: string) {
  return new HttpError(
    409,
    JSON.stringify({ statusCode: 409, message: resource + " already has an overlapping duty", error: "Conflict" }),
    "http://api.test/duties",
  );
}

function localInputValue(value: string): string {
  const date = new Date(value);
  const pad = (part: number) => String(part).padStart(2, "0");
  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
  ].join("-") + "T" + pad(date.getHours()) + ":" + pad(date.getMinutes());
}

function iso(local: string): string {
  return new Date(local).toISOString();
}

function overlappingDuty(id: string, overrides: Partial<DutyView> = {}): DutyView {
  return {
    ...created,
    id,
    driverId: "p2",
    startAt: iso("2026-05-23T09:00"),
    endAt: iso("2026-05-23T09:30"),
    ...overrides,
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.useAllRoutes.mockReturnValue(mockQuery(routes));
  mocks.useAllVehicles.mockReturnValue(mockQuery(vehicles));
  mocks.useAllDrivers.mockReturnValue(mockQuery(drivers));
  mocks.useAllDuties.mockReturnValue(mockQuery([]));
  mocks.useDuty.mockReturnValue(mockQuery(undefined));
  mocks.useCreateDuty.mockReturnValue(mockMutation(vi.fn<Mutate>().mockResolvedValue(created)));
  mocks.useUpdateDuty.mockReturnValue(mockMutation(vi.fn<Mutate>().mockResolvedValue(created)));
});

describe("DutyForm selectors", () => {
  it("muestra opciones legibles y conserva los identificadores como valor", () => {
    renderForm();

    expect(screen.getByRole("option", { name: "Ruta Norte" })).toHaveValue(routeId);
    expect(screen.getByRole("option", { name: "Kangoo (ABC-123)" })).toHaveValue(vehicleId);
    expect(screen.getByRole("option", { name: "Carlos Ramírez" })).toHaveValue(driverId);
    expect(screen.getByLabelText("Ruta")).toHaveValue("");
  });

  it("explica qué catálogo falta y mantiene Guardar deshabilitado", () => {
    mocks.useAllRoutes.mockReturnValue(mockQuery([]));
    renderForm();

    expect(screen.getByText(/No hay rutas activas/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Guardar turno" })).toBeDisabled();
  });

  it.each([
    ["rutas", mocks.useAllRoutes, "Cargando rutas…"],
    ["vehículos", mocks.useAllVehicles, "Cargando vehículos…"],
    ["conductores", mocks.useAllDrivers, "Cargando conductores…"],
  ])("muestra el estado de carga de %s en español", (_catalog, hook, message) => {
    hook.mockReturnValue({ data: undefined, isPending: true, isError: false });
    renderForm();

    expect(screen.getByRole("status")).toHaveTextContent(message);
  });

  it.each([
    ["rutas", mocks.useAllRoutes, "No se pudieron cargar las rutas."],
    ["vehículos", mocks.useAllVehicles, "No se pudieron cargar los vehículos."],
    ["conductores", mocks.useAllDrivers, "No se pudieron cargar los conductores."],
  ])("muestra el error de %s en español", (_catalog, hook, message) => {
    hook.mockReturnValue({ data: undefined, isPending: false, isError: true });
    renderForm();

    expect(screen.getByRole("alert")).toHaveTextContent(message);
  });
});

describe("DutyForm validation", () => {
  it("muestra el error de cada campo modificado y un resumen que enlaza al control", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.selectOptions(screen.getByLabelText("Vehículo"), "");
    fireEvent.change(screen.getByLabelText("Inicio del turno"), { target: { value: startAt } });
    fireEvent.change(screen.getByLabelText("Fin del turno"), { target: { value: "2026-05-23T07:00" } });

    expect(document.getElementById("vehicleId-error")).toHaveTextContent("Selecciona un vehículo.");
    expect(document.getElementById("startAt-error")).not.toBeInTheDocument();
    expect(document.getElementById("endAt-error")).toHaveTextContent("La hora de fin debe ser posterior a la hora de inicio.");
    expect(screen.getByText("Revisa los campos marcados:")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Fin del turno/ })).toHaveAttribute("href", "#endAt");
  });

  it("muestra una advertencia por cada solapamiento local y bloquea el guardado", async () => {
    const user = userEvent.setup();
    const mutateAsync = vi.fn<Mutate>().mockResolvedValue(created);
    mocks.useCreateDuty.mockReturnValue(mockMutation(mutateAsync));
    mocks.useAllDuties.mockReturnValue(mockQuery([
      overlappingDuty("d-veh", { driverId: "p2" }),
      overlappingDuty("d-conductor", { vehicleId: "v2", driverId }),
    ]));
    const { onSaved } = renderForm();

    await fillForm(user);

    expect(screen.getByText("Posibles conflictos de asignación")).toBeInTheDocument();
    expect(screen.getByText("Posible solapamiento de vehículo con el turno d-veh")).toBeInTheDocument();
    expect(screen.getByText("Posible solapamiento de conductor con el turno d-conductor")).toBeInTheDocument();
    expect(screen.getByText(/Cambia el vehículo o ajusta el horario/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Guardar turno" })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Guardar turno" }));
    expect(mutateAsync).not.toHaveBeenCalled();
    expect(onSaved).not.toHaveBeenCalled();
  });

  it("no muestra conflictos cuando el turno solapado está inactivo", async () => {
    const user = userEvent.setup();
    mocks.useAllDuties.mockReturnValue(mockQuery([overlappingDuty("d-inactivo", { isActive: false })]));
    renderForm();

    await fillForm(user);

    expect(screen.queryByText(/Posible solapamiento/)).not.toBeInTheDocument();
  });
});

describe("DutyForm create", () => {
  it("envía un DutyPayload con los identificadores seleccionados y devuelve el DutyView creado", async () => {
    const user = userEvent.setup();
    const mutateAsync = vi.fn<Mutate>().mockResolvedValue(created);
    const updateMutateAsync = vi.fn<Mutate>().mockResolvedValue(created);
    mocks.useCreateDuty.mockReturnValue(mockMutation(mutateAsync));
    mocks.useUpdateDuty.mockReturnValue(mockMutation(updateMutateAsync));
    const { onSaved } = renderForm();

    await fillForm(user);
    await user.click(screen.getByRole("button", { name: "Guardar turno" }));

    await waitFor(() => expect(mutateAsync).toHaveBeenCalledWith(payload));
    expect(updateMutateAsync).not.toHaveBeenCalled();
    expect(onSaved).toHaveBeenCalledWith(created);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("avisa con un toast de éxito antes de llamar a onSaved", async () => {
    const user = userEvent.setup();
    const { onSaved } = renderForm();

    await fillForm(user);
    await user.click(screen.getByRole("button", { name: "Guardar turno" }));

    await waitFor(() => expect(mocks.toastSuccess).toHaveBeenCalledWith("Turno guardado correctamente."));
    expect(mocks.toastSuccess.mock.invocationCallOrder[0]).toBeLessThan(onSaved.mock.invocationCallOrder[0]);
  });

  it("muestra en español el conflicto de vehículo devuelto por el backend y marca el campo", async () => {
    const user = userEvent.setup();
    mocks.useCreateDuty.mockReturnValue(mockMutation(vi.fn<Mutate>().mockRejectedValue(conflict("vehicle"))));
    const { onSaved } = renderForm();

    await fillForm(user);
    await user.click(screen.getByRole("button", { name: "Guardar turno" }));

    const alerts = await screen.findAllByRole("alert");
    expect(alerts.some((alert) => alert.textContent?.includes("El vehículo ya tiene un turno solapado en ese horario."))).toBe(true);
    expect(document.getElementById("vehicleId-error")).toHaveTextContent("El vehículo ya tiene un turno solapado en ese horario.");
    expect(screen.getByLabelText("Vehículo")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Conductor")).not.toHaveAttribute("aria-invalid", "true");
    expect(onSaved).not.toHaveBeenCalled();
  });

  it("muestra en español el conflicto de conductor devuelto por el backend y marca el campo", async () => {
    const user = userEvent.setup();
    mocks.useCreateDuty.mockReturnValue(mockMutation(vi.fn<Mutate>().mockRejectedValue(conflict("driver"))));
    renderForm();

    await fillForm(user);
    await user.click(screen.getByRole("button", { name: "Guardar turno" }));

    const alerts = await screen.findAllByRole("alert");
    expect(alerts.some((alert) => alert.textContent?.includes("El conductor ya tiene un turno solapado en ese horario."))).toBe(true);
    expect(document.getElementById("driverId-error")).toHaveTextContent("El conductor ya tiene un turno solapado en ese horario.");
    expect(screen.getByLabelText("Conductor")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Vehículo")).not.toHaveAttribute("aria-invalid", "true");
  });

  it("muestra el error de la mutación informado por el hook", () => {
    mocks.useCreateDuty.mockReturnValue(mockMutation(vi.fn<Mutate>(), false, true));
    renderForm();

    expect(screen.getByRole("alert")).toHaveTextContent("No se pudo guardar el turno. Inténtalo de nuevo.");
  });

  it("bloquea el guardado localmente cuando la ventana es inválida", async () => {
    const user = userEvent.setup();
    const mutateAsync = vi.fn<Mutate>().mockResolvedValue(created);
    mocks.useCreateDuty.mockReturnValue(mockMutation(mutateAsync));
    renderForm();

    await fillForm(user);
    fireEvent.change(screen.getByLabelText("Fin del turno"), { target: { value: "2026-05-23T07:00" } });
    await user.click(screen.getByRole("button", { name: "Guardar turno" }));

    expect(document.getElementById("endAt-error")).toHaveTextContent("La hora de fin debe ser posterior a la hora de inicio.");
    expect(mutateAsync).not.toHaveBeenCalled();
  });

  it("deshabilita el guardado mientras la mutación está en curso", () => {
    mocks.useCreateDuty.mockReturnValue(mockMutation(vi.fn<Mutate>(), true));
    renderForm();

    expect(screen.getByRole("button", { name: "Guardando…" })).toBeDisabled();
  });
});

describe("DutyForm edit", () => {
  it("siembra el formulario desde useDuty y guarda con { id, payload }", async () => {
    const user = userEvent.setup();
    mocks.useDuty.mockReturnValue(mockQuery(created));
    const mutateAsync = vi.fn<Mutate>().mockResolvedValue(created);
    const createMutateAsync = vi.fn<Mutate>().mockResolvedValue(created);
    mocks.useCreateDuty.mockReturnValue(mockMutation(createMutateAsync));
    mocks.useUpdateDuty.mockReturnValue(mockMutation(mutateAsync));
    const { onSaved } = renderForm(dutyId);

    expect(mocks.useDuty).toHaveBeenCalledWith(dutyId);
    expect(screen.getByRole("heading", { name: "Editar turno" })).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByLabelText("Ruta")).toHaveValue(routeId);
      expect(screen.getByLabelText("Vehículo")).toHaveValue(vehicleId);
      expect(screen.getByLabelText("Conductor")).toHaveValue(driverId);
      expect(screen.getByLabelText("Inicio del turno")).toHaveValue(localInputValue(created.startAt));
      expect(screen.getByLabelText("Fin del turno")).toHaveValue(localInputValue(created.endAt));
    });

    await user.click(screen.getByRole("button", { name: "Guardar cambios" }));

    const expectedPayload = { ...payload, startAt: localInputValue(created.startAt), endAt: localInputValue(created.endAt) };
    await waitFor(() => expect(mutateAsync).toHaveBeenCalledWith({ id: dutyId, payload: expectedPayload }));
    expect(createMutateAsync).not.toHaveBeenCalled();
    expect(onSaved).toHaveBeenCalledWith(created);
  });

  it("muestra en español el conflicto devuelto al actualizar", async () => {
    const user = userEvent.setup();
    mocks.useDuty.mockReturnValue(mockQuery(created));
    mocks.useUpdateDuty.mockReturnValue(mockMutation(vi.fn<Mutate>().mockRejectedValue(conflict("vehicle"))));
    renderForm(dutyId);

    await user.click(screen.getByRole("button", { name: "Guardar cambios" }));

    const alerts = await screen.findAllByRole("alert");
    expect(alerts.some((alert) => alert.textContent?.includes("El vehículo ya tiene un turno solapado en ese horario."))).toBe(true);
  });

  it("no informa como conflicto el propio turno que se está editando", async () => {
    const user = userEvent.setup();
    mocks.useDuty.mockReturnValue(mockQuery(created));
    mocks.useAllDuties.mockReturnValue(mockQuery([created]));
    const mutateAsync = vi.fn<Mutate>().mockResolvedValue(created);
    mocks.useUpdateDuty.mockReturnValue(mockMutation(mutateAsync));
    renderForm(dutyId);

    await waitFor(() => expect(screen.getByLabelText("Ruta")).toHaveValue(routeId));
    expect(screen.queryByText(/Posible solapamiento/)).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Guardar cambios" }));
    await waitFor(() => expect(mutateAsync).toHaveBeenCalled());
  });

  it("muestra carga y error del detalle en español", () => {
    mocks.useDuty.mockReturnValue({ data: undefined, isPending: true, isError: false });
    const { unmount } = renderForm(dutyId);
    expect(screen.getByText("Cargando turno para editar…")).toBeInTheDocument();
    unmount();

    mocks.useDuty.mockReturnValue({ data: undefined, isPending: false, isError: true });
    renderForm(dutyId);
    expect(screen.getByRole("alert")).toHaveTextContent("No se pudo cargar el turno para editar.");
  });

  it("deshabilita el guardado y muestra el error mientras actualiza", () => {
    mocks.useDuty.mockReturnValue(mockQuery(created));
    mocks.useUpdateDuty.mockReturnValue(mockMutation(vi.fn<Mutate>(), true));
    renderForm(dutyId);

    expect(screen.getByRole("button", { name: "Actualizando…" })).toBeDisabled();
  });
});
