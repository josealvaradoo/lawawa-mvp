import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { HttpError } from "@/lib/http";
import type { VehicleView } from "@/lib/vehicle/vehicle.type";
import { VehicleFormView } from "./VehicleFormView";

const mocks = vi.hoisted(() => ({
  push: vi.fn(),
  useVehicle: vi.fn(),
  useCreateVehicle: vi.fn(),
  useUpdateVehicle: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
}));

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: mocks.push }) }));
vi.mock("@/hooks/vehicles/useVehicles", () => ({
  useVehicle: mocks.useVehicle,
  useCreateVehicle: mocks.useCreateVehicle,
  useUpdateVehicle: mocks.useUpdateVehicle,
}));

type User = ReturnType<typeof userEvent.setup>;

function apiFailure(body: unknown, status = 400): HttpError {
  return new HttpError(
    status,
    typeof body === "string" ? body : JSON.stringify(body),
    "http://api.test/vehicles",
  );
}

function expectFieldMessage(message: string) {
  expect(screen.getAllByText(message).length).toBeGreaterThan(0);
}

const savedVehicle: VehicleView = {
  id: "VEH-1284",
  name: "Kangoo 01",
  brand: "Renault",
  model: "Kangoo",
  plate: "ABC-1284",
  maxPassengers: 18,
  color: "Blanco perla",
  isActive: true,
};

function mockVehicleQuery(result: Partial<{ data: VehicleView | undefined; isPending: boolean; isError: boolean }> = {}) {
  mocks.useVehicle.mockReturnValue({ data: savedVehicle, isPending: false, isError: false, ...result });
}

function mockMutations(options: {
  createPending?: boolean;
  createError?: boolean;
  updatePending?: boolean;
  updateError?: boolean;
} = {}) {
  mocks.useCreateVehicle.mockReturnValue({
    mutateAsync: mocks.create,
    isPending: options.createPending ?? false,
    isError: options.createError ?? false,
  });
  mocks.useUpdateVehicle.mockReturnValue({
    mutateAsync: mocks.update,
    isPending: options.updatePending ?? false,
    isError: options.updateError ?? false,
  });
}

async function fillCreateForm(user: User) {
  await user.type(screen.getByLabelText("Nombre"), "Kangoo 07");
  await user.type(screen.getByLabelText("Marca"), "Renault");
  await user.type(screen.getByLabelText("Modelo"), "Kangoo");
  const plate = screen.getByLabelText("Placa");
  await user.type(plate, "abc-9001");
  expect(plate).toHaveValue("ABC-9001");
  const capacity = screen.getByRole("spinbutton", { name: "Capacidad máxima" });
  await user.clear(capacity);
  await user.type(capacity, "22");
  await user.type(screen.getByLabelText("Color"), "Blanco");
}

async function fillEditForm(user: User) {
  const name = screen.getByLabelText("Nombre");
  await user.clear(name);
  await user.type(name, "Kangoo 02");
  const plate = screen.getByLabelText("Placa");
  await user.clear(plate);
  await user.type(plate, "abc-9001");
  expect(plate).toHaveValue("ABC-9001");
  const capacity = screen.getByRole("spinbutton", { name: "Capacidad máxima" });
  await user.clear(capacity);
  await user.type(capacity, "22");
  const color = screen.getByLabelText("Color");
  await user.clear(color);
  await user.type(color, "Blanco");
}

describe("VehicleFormView", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.create.mockResolvedValue({ id: "VEH-NEW", plate: "ABC-9001", isActive: true });
    mocks.update.mockResolvedValue({ id: "VEH-1284", plate: "ABC-9001", isActive: true });
    mockVehicleQuery();
    mockMutations();
  });

  it("abre el drawer con los campos exactos y sus claves del backend al crear", () => {
    render(<VehicleFormView />);

    expect(screen.getByRole("dialog", { name: "Nuevo vehículo" })).toBeInTheDocument();
    for (const key of ["name", "brand", "model", "plate", "maxPassengers", "color"]) {
      expect(screen.getByText(key)).toBeInTheDocument();
    }
    for (const label of ["Nombre", "Marca", "Modelo", "Placa", "Capacidad máxima", "Color"]) {
      expect(screen.getByLabelText(label)).toBeInTheDocument();
    }
    expect(screen.getAllByRole("textbox")).toHaveLength(5);
    expect(screen.getByRole("spinbutton", { name: "Capacidad máxima" })).toHaveValue(1);
    expect(screen.queryByText("isActive")).not.toBeInTheDocument();
    expect(screen.queryByRole("switch", { name: "Activo" })).not.toBeInTheDocument();
  });

  it("valida los campos obligatorios sin guardar ni navegar al crear", async () => {
    const user = userEvent.setup();
    render(<VehicleFormView />);

    await user.click(screen.getByRole("button", { name: "Guardar vehículo" }));

    expectFieldMessage("El nombre es obligatorio.");
    expectFieldMessage("La marca es obligatoria.");
    expectFieldMessage("El modelo es obligatorio.");
    expectFieldMessage("La placa es obligatoria.");
    expectFieldMessage("El color es obligatorio.");
    expect(mocks.create).not.toHaveBeenCalled();
    expect(mocks.update).not.toHaveBeenCalled();
    expect(mocks.push).not.toHaveBeenCalled();
  });

  it("normaliza la placa, envía el payload del backend y vuelve al listado al crear", async () => {
    const user = userEvent.setup();
    render(<VehicleFormView />);
    await fillCreateForm(user);

    await user.click(screen.getByRole("button", { name: "Guardar vehículo" }));

    await waitFor(() => expect(mocks.create).toHaveBeenCalledWith({
      name: "Kangoo 07",
      brand: "Renault",
      model: "Kangoo",
      plate: "ABC-9001",
      maxPassengers: 22,
      color: "Blanco",
    }));
    expect(mocks.update).not.toHaveBeenCalled();
    await waitFor(() => expect(mocks.push).toHaveBeenCalledWith("/vehicles"));
    expect(await screen.findByText("Vehículo creado correctamente.")).toBeInTheDocument();
  });

  it("cierra el drawer y vuelve al listado sin guardar al crear", async () => {
    const user = userEvent.setup();
    render(<VehicleFormView />);

    await user.click(screen.getByRole("button", { name: "Cancelar" }));

    expect(mocks.create).not.toHaveBeenCalled();
    expect(mocks.update).not.toHaveBeenCalled();
    expect(mocks.push).toHaveBeenCalledWith("/vehicles");
  });

  it("muestra el botón ocupado mientras guarda la creación", () => {
    mockMutations({ createPending: true });
    render(<VehicleFormView />);

    const save = screen.getByRole("button", { name: "Guardar vehículo" });
    expect(save).toBeDisabled();
    expect(save).toHaveAttribute("aria-busy", "true");
  });

  it("muestra un banner reintentable cuando el backend no identifica el campo", async () => {
    const user = userEvent.setup();
    mocks.create.mockRejectedValueOnce(apiFailure({ statusCode: 500, message: "Database is down" }, 500));
    render(<VehicleFormView />);
    await fillCreateForm(user);
    await user.click(screen.getByRole("button", { name: "Guardar vehículo" }));

    const banner = await screen.findByRole("alert");
    expect(banner).toHaveTextContent("No se pudo guardar el vehículo. Inténtalo de nuevo.");
    await user.click(within(banner).getByRole("button", { name: "Reintentar" }));

    expect(mocks.create).toHaveBeenCalledTimes(2);
  });

  it("siembra el formulario con useVehicle y usa títulos de edición en español", () => {
    render(<VehicleFormView id="VEH-1284" />);

    expect(mocks.useVehicle).toHaveBeenCalledWith("VEH-1284");
    expect(screen.getByRole("dialog", { name: "Editar vehículo" })).toBeInTheDocument();
    expect(screen.getByText("Actualiza los datos del vehículo registrado en la flota.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Guardar cambios" })).toBeInTheDocument();
    expect(screen.getByLabelText("Nombre")).toHaveValue("Kangoo 01");
    expect(screen.getByLabelText("Marca")).toHaveValue("Renault");
    expect(screen.getByLabelText("Modelo")).toHaveValue("Kangoo");
    expect(screen.getByLabelText("Placa")).toHaveValue("ABC-1284");
    expect(screen.getByRole("spinbutton", { name: "Capacidad máxima" })).toHaveValue(18);
    expect(screen.getByLabelText("Color")).toHaveValue("Blanco perla");
  });

  it("valida los campos sin actualizar ni navegar al editar", async () => {
    const user = userEvent.setup();
    render(<VehicleFormView id="VEH-1284" />);

    await user.clear(screen.getByLabelText("Nombre"));
    await user.click(screen.getByRole("button", { name: "Guardar cambios" }));

    expectFieldMessage("El nombre es obligatorio.");
    expect(mocks.update).not.toHaveBeenCalled();
    expect(mocks.create).not.toHaveBeenCalled();
    expect(mocks.push).not.toHaveBeenCalled();
  });

  it("guarda con useUpdateVehicle como { id, payload } y vuelve al listado", async () => {
    const user = userEvent.setup();
    render(<VehicleFormView id="VEH-1284" />);
    await fillEditForm(user);

    await user.click(screen.getByRole("button", { name: "Guardar cambios" }));

    await waitFor(() => expect(mocks.update).toHaveBeenCalledWith({
      id: "VEH-1284",
      payload: {
        name: "Kangoo 02",
        brand: "Renault",
        model: "Kangoo",
        plate: "ABC-9001",
        maxPassengers: 22,
        color: "Blanco",
      },
    }));
    expect(mocks.create).not.toHaveBeenCalled();
    await waitFor(() => expect(mocks.push).toHaveBeenCalledWith("/vehicles"));
    expect(await screen.findByText("Vehículo actualizado correctamente.")).toBeInTheDocument();
  });

  it("muestra el estado de carga de la consulta al editar", () => {
    mockVehicleQuery({ data: undefined, isPending: true });
    render(<VehicleFormView id="VEH-1284" />);

    expect(mocks.useVehicle).toHaveBeenCalledWith("VEH-1284");
    expect(screen.getByRole("status")).toHaveTextContent("Cargando vehículo…");
    expect(screen.queryByRole("button", { name: "Guardar cambios" })).not.toBeInTheDocument();
  });

  it("muestra el error de la consulta al editar", () => {
    mockVehicleQuery({ data: undefined, isError: true });
    render(<VehicleFormView id="VEH-1284" />);

    expect(screen.getByRole("alert")).toHaveTextContent("No se pudo cargar el vehículo.");
    expect(screen.queryByRole("button", { name: "Guardar cambios" })).not.toBeInTheDocument();
  });

  it("muestra el botón ocupado mientras actualiza", () => {
    mockMutations({ updatePending: true });
    render(<VehicleFormView id="VEH-1284" />);

    const save = screen.getByRole("button", { name: "Guardar cambios" });
    expect(save).toBeDisabled();
    expect(save).toHaveAttribute("aria-busy", "true");
  });

  it("traduce los errores de campo del backend y enfoca el control desde el resumen", async () => {
    const user = userEvent.setup();
    mocks.create.mockRejectedValueOnce(apiFailure({
      statusCode: 400,
      message: [
        "plate: Required",
        "maxPassengers: Expected number, received string",
      ],
    }));
    render(<VehicleFormView />);
    await fillCreateForm(user);
    await user.click(screen.getByRole("button", { name: "Guardar vehículo" }));

    const link = await screen.findByRole("link", { name: /Placa: La placa es obligatoria/ });
    expect(link).toHaveAttribute("href", "#plate");
    expectFieldMessage("La capacidad debe ser un número entero mayor que cero.");
    await user.click(link);

    expect(screen.getByLabelText("Placa")).toHaveFocus();
    expect(screen.queryByText("No se pudo guardar el vehículo. Inténtalo de nuevo.")).not.toBeInTheDocument();
    expect(mocks.push).not.toHaveBeenCalled();
  });
});
