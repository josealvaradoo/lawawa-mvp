import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppStateProvider } from "@/components/providers/AppStateProvider";
import { useAppState } from "@/hooks/useAppState";
import { DriverFormView } from "./DriverFormView";

const { push } = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

function DriverProbe() {
  const { drivers } = useAppState();
  return <output data-testid="conductores">{drivers.map((driver) => driver.firstName).join(",")}</output>;
}

function renderForm() {
  return render(
    <AppStateProvider>
      <DriverFormView />
      <DriverProbe />
    </AppStateProvider>,
  );
}

describe("DriverFormView", () => {
  beforeEach(() => push.mockClear());

  it("muestra errores y no guarda cuando faltan campos obligatorios", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole("button", { name: "Guardar conductor" }));

    expect(screen.getByText("El nombre es obligatorio.")).toBeInTheDocument();
    expect(screen.getByText("El apellido es obligatorio.")).toBeInTheDocument();
    expect(screen.getByText("La fecha de nacimiento es obligatoria.")).toBeInTheDocument();
    expect(screen.getByText("La cédula es obligatoria.")).toBeInTheDocument();
    expect(screen.getByText("El correo electrónico es obligatorio.")).toBeInTheDocument();
    expect(screen.getByText("El teléfono es obligatorio.")).toBeInTheDocument();
    expect(screen.getByTestId("conductores")).not.toHaveTextContent("Elena");
    expect(push).not.toHaveBeenCalled();
  });

  it("guarda con addDriver y navega al listado al enviar el formulario", async () => {
    const user = userEvent.setup();
    renderForm();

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

    await user.click(screen.getByRole("button", { name: "Guardar conductor" }));

    expect(screen.getByTestId("conductores")).toHaveTextContent("Elena");
    expect(push).toHaveBeenCalledWith("/drivers");
  });

  it("cierra el drawer y vuelve al listado al cancelar", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole("button", { name: "Cancelar" }));

    expect(push).toHaveBeenCalledWith("/drivers");
  });
});
