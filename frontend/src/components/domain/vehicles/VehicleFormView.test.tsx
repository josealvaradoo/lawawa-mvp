import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppStateProvider } from "@/components/providers/AppStateProvider";
import { useAppState } from "@/hooks/useAppState";
import { VehicleFormView } from "./VehicleFormView";

const navigation = vi.hoisted(() => ({ push: vi.fn() }));

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: navigation.push }) }));

function StateProbe() {
  const { vehicles } = useAppState();
  return (
    <div>
      <span data-testid="vehicle-count">{vehicles.length}</span>
      <span data-testid="vehicle-summary">
        {vehicles.map((vehicle) => vehicle.plate + ":" + (vehicle.isActive ? "activo" : "inactivo")).join(",")}
      </span>
    </div>
  );
}

function renderForm() {
  return render(
    <AppStateProvider>
      <VehicleFormView />
      <StateProbe />
    </AppStateProvider>,
  );
}

describe("VehicleFormView", () => {
  beforeEach(() => {
    navigation.push.mockClear();
  });

  it("abre el drawer con los campos exactos y sus claves del backend", () => {
    renderForm();

    expect(screen.getByRole("dialog", { name: "Nuevo vehículo" })).toBeInTheDocument();
    for (const key of ["name", "brand", "model", "plate", "maxPassengers", "color", "isActive"]) {
      expect(screen.getByText(key)).toBeInTheDocument();
    }
    for (const label of ["Nombre", "Marca", "Modelo", "Placa", "Capacidad máxima", "Color"]) {
      expect(screen.getByLabelText(label)).toBeInTheDocument();
    }
    expect(screen.getAllByRole("textbox")).toHaveLength(5);
    expect(screen.getByRole("spinbutton", { name: "Capacidad máxima" })).toHaveValue(1);
    expect(screen.getByRole("switch", { name: "Activo" })).toHaveAttribute("aria-checked", "true");
  });

  it("valida los campos obligatorios sin guardar ni navegar", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole("button", { name: "Guardar vehículo" }));

    expect(screen.getByText("El nombre es obligatorio.")).toBeInTheDocument();
    expect(screen.getByText("La marca es obligatoria.")).toBeInTheDocument();
    expect(screen.getByText("El modelo es obligatorio.")).toBeInTheDocument();
    expect(screen.getByText("La placa es obligatoria.")).toBeInTheDocument();
    expect(screen.getByText("El color es obligatorio.")).toBeInTheDocument();
    expect(navigation.push).not.toHaveBeenCalled();
    expect(screen.getByTestId("vehicle-count")).toHaveTextContent("6");
  });

  it("normaliza la placa, guarda el vehículo y vuelve al listado", async () => {
    const user = userEvent.setup();
    renderForm();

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
    await user.click(screen.getByRole("switch", { name: "Activo" }));

    await user.click(screen.getByRole("button", { name: "Guardar vehículo" }));

    expect(navigation.push).toHaveBeenCalledWith("/vehicles");
    expect(screen.getByTestId("vehicle-count")).toHaveTextContent("7");
    expect(screen.getByTestId("vehicle-summary")).toHaveTextContent("ABC-9001:inactivo");
  });

  it("cierra el drawer y vuelve al listado sin guardar", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole("button", { name: "Cancelar" }));

    expect(navigation.push).toHaveBeenCalledWith("/vehicles");
    expect(screen.getByTestId("vehicle-count")).toHaveTextContent("6");
  });
});
