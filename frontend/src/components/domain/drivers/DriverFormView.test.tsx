import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/components/providers/ToastProvider";
import { HttpError } from "@/lib/http";
import type { DriverView } from "@/lib/driver/driver.type";
import { DriverFormView } from "./DriverFormView";

const {
  createMutate,
  updateMutate,
  push,
  detailRefetch,
  useCreateDriver,
  useUpdateDriver,
  useDriver,
} = vi.hoisted(() => ({
  createMutate: vi.fn(),
  updateMutate: vi.fn(),
  push: vi.fn(),
  detailRefetch: vi.fn(),
  useCreateDriver: vi.fn(),
  useUpdateDriver: vi.fn(),
  useDriver: vi.fn(),
}));
vi.mock("@/hooks/drivers/useDrivers", () => ({ useCreateDriver, useUpdateDriver, useDriver }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

const storedDriver: DriverView = {
  id: "DRV-1042",
  firstName: "Carlos",
  lastName: "Ramírez",
  birthdate: "1990-06-14",
  dni: "V-12845936",
  email: "carlos.ramirez@wawa.com",
  phoneNumber: "+58 412 884 2190",
  avatar: "https://cdn.example.com/carlos.png",
  isActive: true,
};

const expectedPayload = {
  firstName: "Carlos",
  lastName: "Ramírez",
  birthdate: "1990-06-14",
  dni: "V-12845936",
  email: "carlos.ramirez@wawa.com",
  phoneNumber: "+58 412 884 2190",
  avatar: "https://cdn.example.com/carlos.png",
};

function mockDetail(result: Record<string, unknown> = {}) {
  useDriver.mockReturnValue({
    data: storedDriver,
    isPending: false,
    isError: false,
    refetch: detailRefetch,
    ...result,
  });
}

function renderForm(id?: string) {
  return render(
    <ToastProvider>
      <DriverFormView id={id} />
    </ToastProvider>,
  );
}

async function fillRequiredFields() {
  const fields: Array<[string, string]> = [
    ["Nombre", "Elena"],
    ["Apellido", "Torres"],
    ["Cédula", "V-98765432"],
    ["Correo electrónico", "elena@empresa.com"],
    ["Teléfono", "+58 412 111 2233"],
  ];
  for (const [label, value] of fields) {
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  }
  fireEvent.change(screen.getByLabelText("Fecha de nacimiento"), { target: { value: "1991-03-12" } });
}

describe("DriverFormView", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    createMutate.mockResolvedValue({ id: "DRV-NEW" });
    updateMutate.mockResolvedValue({ id: "DRV-1042" });
    useCreateDriver.mockReturnValue({ mutateAsync: createMutate, isPending: false, isError: false });
    useUpdateDriver.mockReturnValue({ mutateAsync: updateMutate, isPending: false, isError: false });
    useDriver.mockReturnValue({
      data: undefined,
      isPending: false,
      isError: false,
      refetch: detailRefetch,
    });
  });

  it("muestra títulos y botón de creación en español cuando no hay id", () => {
    renderForm();

    expect(screen.getByRole("heading", { level: 1, name: "Nuevo conductor" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Nuevo conductor" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Guardar conductor" })).toBeInTheDocument();
  });

  it("muestra errores y no llama a la mutación cuando faltan campos obligatorios", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole("button", { name: "Guardar conductor" }));

    expect(screen.getByText("El nombre es obligatorio.")).toBeInTheDocument();
    expect(screen.getByText("El apellido es obligatorio.")).toBeInTheDocument();
    expect(screen.getByText("La fecha de nacimiento es obligatoria.")).toBeInTheDocument();
    expect(screen.getByText("La cédula es obligatoria.")).toBeInTheDocument();
    expect(screen.getByText("El correo electrónico es obligatorio.")).toBeInTheDocument();
    expect(screen.getByText("El teléfono es obligatorio.")).toBeInTheDocument();
    expect(createMutate).not.toHaveBeenCalled();
    expect(updateMutate).not.toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();
  });

  it("valida el correo y la URL del avatar antes de mutar", async () => {
    const user = userEvent.setup();
    renderForm();
    await fillRequiredFields();
    fireEvent.change(screen.getByLabelText("Correo electrónico"), { target: { value: "correo-invalido" } });
    fireEvent.change(screen.getByLabelText("Avatar"), { target: { value: "avatar.png" } });

    await user.click(screen.getByRole("button", { name: "Guardar conductor" }));

    expect(screen.getByText("Introduce un correo electrónico válido.")).toBeInTheDocument();
    expect(screen.getByText("Introduce una URL válida.")).toBeInTheDocument();
    expect(createMutate).not.toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();
  });

  it("guarda con useCreateDriver y navega al listado al enviar el formulario", async () => {
    const user = userEvent.setup();
    renderForm();
    await fillRequiredFields();

    await user.click(screen.getByRole("button", { name: "Guardar conductor" }));

    expect(createMutate).toHaveBeenCalledWith({
      firstName: "Elena",
      lastName: "Torres",
      birthdate: "1991-03-12",
      dni: "V-98765432",
      email: "elena@empresa.com",
      phoneNumber: "+58 412 111 2233",
      avatar: "",
    });
    expect(createMutate.mock.calls[0][0]).not.toHaveProperty("isActive");
    expect(updateMutate).not.toHaveBeenCalled();
    expect(push).toHaveBeenCalledWith("/drivers");
  });

  it("anuncia con un toast el alta correcta del conductor", async () => {
    const user = userEvent.setup();
    renderForm();
    await fillRequiredFields();

    await user.click(screen.getByRole("button", { name: "Guardar conductor" }));

    expect(screen.getByRole("status")).toHaveTextContent("Conductor guardado correctamente.");
    expect(push).toHaveBeenCalledWith("/drivers");
  });

  it("anuncia con un toast la actualización correcta del conductor", async () => {
    const user = userEvent.setup();
    mockDetail();
    renderForm("DRV-1042");

    await user.click(screen.getByRole("button", { name: "Guardar cambios" }));

    expect(screen.getByRole("status")).toHaveTextContent("Conductor guardado correctamente.");
    expect(push).toHaveBeenCalledWith("/drivers/DRV-1042");
  });

  it("mapea errores de campo del backend, resume los desconocidos y enfoca el control", async () => {
    const user = userEvent.setup();
    createMutate.mockRejectedValueOnce(new HttpError(
      400,
      JSON.stringify({
        statusCode: 400,
        message: ["email must be an email", "unexpected payload"],
        error: "Bad Request",
      }),
      "http://api.test/drivers",
    ));
    renderForm();
    await fillRequiredFields();

    await user.click(screen.getByRole("button", { name: "Guardar conductor" }));

    const email = screen.getByLabelText("Correo electrónico");
    expect(email).toHaveAttribute("id", "driver-email");
    expect(email).toHaveAttribute("aria-invalid", "true");
    expect(screen.getAllByText("Introduce un correo electrónico válido.")).toHaveLength(1);
    expect(screen.getAllByRole("alert").some((node) => (
      node.textContent?.includes("Los datos del conductor no son válidos. Revisa los campos marcados.")
    ))).toBe(true);

    const summaryLink = screen.getByRole("link", {
      name: /Correo electrónico: Introduce un correo electrónico válido\./,
    });
    expect(summaryLink).toHaveAttribute("href", "#driver-email");
    await user.click(summaryLink);
    expect(email).toHaveFocus();
    expect(push).not.toHaveBeenCalled();
  });

  it("muestra un error en español cuando la mutación falla", async () => {
    const user = userEvent.setup();
    createMutate.mockRejectedValueOnce(new Error("network"));
    renderForm();
    await fillRequiredFields();

    await user.click(screen.getByRole("button", { name: "Guardar conductor" }));

    expect(screen.getByRole("alert")).toHaveTextContent("No se pudo guardar el conductor.");
    expect(push).not.toHaveBeenCalled();
  });

  it("cierra el drawer y vuelve al listado al cancelar", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole("button", { name: "Cancelar" }));

    expect(push).toHaveBeenCalledWith("/drivers");
    expect(createMutate).not.toHaveBeenCalled();
  });

  it("siembra el formulario con useDriver(id) y guarda con useUpdateDriver({ id, payload })", async () => {
    const user = userEvent.setup();
    mockDetail();
    renderForm("DRV-1042");

    expect(useDriver).toHaveBeenCalledWith("DRV-1042");
    expect(screen.getByRole("heading", { level: 1, name: "Editar conductor" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Editar conductor" })).toBeInTheDocument();
    expect(screen.getByLabelText("Nombre")).toHaveValue("Carlos");
    expect(screen.getByLabelText("Apellido")).toHaveValue("Ramírez");
    expect(screen.getByLabelText("Fecha de nacimiento")).toHaveValue("1990-06-14");
    expect(screen.getByLabelText("Cédula")).toHaveValue("V-12845936");
    expect(screen.getByLabelText("Correo electrónico")).toHaveValue("carlos.ramirez@wawa.com");
    expect(screen.getByLabelText("Teléfono")).toHaveValue("+58 412 884 2190");
    expect(screen.getByLabelText("Avatar")).toHaveValue("https://cdn.example.com/carlos.png");

    await user.clear(screen.getByLabelText("Nombre"));
    await user.type(screen.getByLabelText("Nombre"), "Carlos Alberto");
    await user.click(screen.getByRole("button", { name: "Guardar cambios" }));

    expect(updateMutate).toHaveBeenCalledWith({
      id: "DRV-1042",
      payload: { ...expectedPayload, firstName: "Carlos Alberto" },
    });
    expect(createMutate).not.toHaveBeenCalled();
    expect(push).toHaveBeenCalledWith("/drivers/DRV-1042");
  });

  it("valida los campos sembrados antes de actualizar", async () => {
    const user = userEvent.setup();
    mockDetail();
    renderForm("DRV-1042");

    await user.clear(screen.getByLabelText("Nombre"));
    await user.click(screen.getByRole("button", { name: "Guardar cambios" }));

    expect(screen.getByText("El nombre es obligatorio.")).toBeInTheDocument();
    expect(updateMutate).not.toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();
  });

  it("muestra carga accesible y reintenta con refetch mientras se obtiene el conductor", async () => {
    const user = userEvent.setup();
    mockDetail({ data: undefined, isPending: true });
    renderForm("DRV-1042");

    const banner = screen.getByRole("status");
    expect(banner).toHaveTextContent("Cargando datos del conductor…");
    expect(banner).toHaveAttribute("aria-live", "polite");
    await user.click(within(banner).getByRole("button", { name: "Reintentar" }));
    expect(detailRefetch).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: "Guardar cambios" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));
    expect(updateMutate).not.toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();
  });

  it("muestra el error accesible del query y reintenta con refetch", async () => {
    const user = userEvent.setup();
    mockDetail({ data: undefined, isError: true });
    renderForm("DRV-1042");

    const banner = screen.getByRole("alert");
    expect(banner).toHaveTextContent("No se pudo cargar el conductor.");
    expect(banner).toHaveAttribute("aria-live", "assertive");
    await user.click(within(banner).getByRole("button", { name: "Reintentar" }));
    expect(detailRefetch).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: "Guardar cambios" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));
    expect(updateMutate).not.toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();
  });

  it("muestra el estado pendiente de useUpdateDriver en el botón", () => {
    mockDetail();
    useUpdateDriver.mockReturnValue({ mutateAsync: updateMutate, isPending: true, isError: false });
    renderForm("DRV-1042");

    const button = screen.getByRole("button", { name: "Guardando cambios…" });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
  });

  it("muestra el error de useUpdateDriver sin navegar", () => {
    mockDetail();
    useUpdateDriver.mockReturnValue({ mutateAsync: updateMutate, isPending: false, isError: true });
    renderForm("DRV-1042");

    expect(screen.getByRole("alert")).toHaveTextContent("No se pudo guardar el conductor.");
    expect(push).not.toHaveBeenCalled();
  });

  it("muestra un error en español cuando falla la mutación de edición", async () => {
    const user = userEvent.setup();
    mockDetail();
    updateMutate.mockRejectedValueOnce(new Error("network"));
    renderForm("DRV-1042");

    await user.click(screen.getByRole("button", { name: "Guardar cambios" }));

    expect(screen.getByRole("alert")).toHaveTextContent("No se pudo guardar el conductor.");
    expect(updateMutate).toHaveBeenCalledWith({ id: "DRV-1042", payload: expectedPayload });
    expect(push).not.toHaveBeenCalled();
  });
});
