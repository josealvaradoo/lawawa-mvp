import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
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

    expect(screen.getByText("El nombre es obligatorio.")).toBeInTheDocument();
    expect(screen.getByText("La marca es obligatoria.")).toBeInTheDocument();
    expect(screen.getByText("El modelo es obligatorio.")).toBeInTheDocument();
    expect(screen.getByText("La placa es obligatoria.")).toBeInTheDocument();
    expect(screen.getByText("El color es obligatorio.")).toBeInTheDocument();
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
  });

  it("cierra el drawer y vuelve al listado sin guardar al crear", async () => {
    const user = userEvent.setup();
    render(<VehicleFormView />);

    await user.click(screen.getByRole("button", { name: "Cancelar" }));

    expect(mocks.create).not.toHaveBeenCalled();
    expect(mocks.update).not.toHaveBeenCalled();
    expect(mocks.push).toHaveBeenCalledWith("/vehicles");
  });

  it("muestra un mensaje breve mientras guarda la creación", () => {
    mockMutations({ createPending: true });
    render(<VehicleFormView />);

    expect(screen.getByRole("status")).toHaveTextContent("Guardando vehículo…");
    expect(screen.getByRole("button", { name: "Guardar vehículo" })).toBeDisabled();
  });

  it("muestra un mensaje breve cuando falla la creación", () => {
    mockMutations({ createError: true });
    render(<VehicleFormView />);

    expect(screen.getByRole("alert")).toHaveTextContent("No se pudo guardar el vehículo.");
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

    expect(screen.getByText("El nombre es obligatorio.")).toBeInTheDocument();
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

  it("muestra un mensaje breve mientras actualiza", () => {
    mockMutations({ updatePending: true });
    render(<VehicleFormView id="VEH-1284" />);

    expect(screen.getByRole("status")).toHaveTextContent("Guardando vehículo…");
    expect(screen.getByRole("button", { name: "Guardar cambios" })).toBeDisabled();
  });

  it("muestra un mensaje breve cuando falla la actualización", () => {
    mockMutations({ updateError: true });
    render(<VehicleFormView id="VEH-1284" />);

    expect(screen.getByRole("alert")).toHaveTextContent("No se pudo guardar el vehículo.");
  });
});
