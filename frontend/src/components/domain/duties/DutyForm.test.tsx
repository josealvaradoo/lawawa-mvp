import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AppStateProvider } from "@/components/providers/AppStateProvider";
import { useAppState } from "@/hooks/useAppState";
import type { Duty } from "@/lib/types";
import { DutyForm } from "./DutyForm";

function DutyCountProbe() {
  const { duties } = useAppState();
  return <output data-testid="duty-count">{duties.length}</output>;
}

function renderForm() {
  const onCancel = vi.fn();
  const onSaved = vi.fn<(duty: Duty) => void>();
  render(
    <AppStateProvider>
      <DutyForm onCancel={onCancel} onSaved={onSaved} />
      <DutyCountProbe />
    </AppStateProvider>,
  );
  return { onCancel, onSaved };
}

function setDateTime(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

describe("DutyForm", () => {
  it("bloquea el guardado cuando el vehículo ya tiene un turno solapado", async () => {
    const user = userEvent.setup();
    const { onSaved } = renderForm();

    await user.selectOptions(screen.getByLabelText("Vehículo"), "VEH-1284");
    setDateTime("Inicio del turno", "2026-05-23T08:00");
    setDateTime("Fin del turno", "2026-05-23T08:15");
    await user.click(screen.getByRole("button", { name: "Guardar turno" }));

    expect(screen.getByRole("alert")).toHaveTextContent(
      "El vehículo seleccionado ya tiene un turno que se solapa en ese horario.",
    );
    expect(screen.getByTestId("duty-count")).toHaveTextContent("6");
    expect(onSaved).not.toHaveBeenCalled();
  });

  it("permite guardar cuando la ventana empieza justo al terminar el turno anterior", async () => {
    const user = userEvent.setup();
    const { onSaved } = renderForm();

    await user.selectOptions(screen.getByLabelText("Vehículo"), "VEH-1284");
    setDateTime("Inicio del turno", "2026-05-23T08:28");
    setDateTime("Fin del turno", "2026-05-23T09:00");
    expect(screen.getByLabelText("Inicio del turno")).toHaveValue("2026-05-23T08:28");
    expect(screen.getByLabelText("Fin del turno")).toHaveValue("2026-05-23T09:00");
    await user.click(screen.getByRole("button", { name: "Guardar turno" }));

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByTestId("duty-count")).toHaveTextContent("7");
    expect(onSaved).toHaveBeenCalledOnce();
  });
});
