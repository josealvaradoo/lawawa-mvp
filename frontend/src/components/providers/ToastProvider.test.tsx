import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { ToastProvider, useToast } from "./ToastProvider";

function Trigger() {
  const toast = useToast();
  return (
    <>
      <button onClick={() => toast.success("Ruta guardada correctamente.")}>Confirmar</button>
      <button onClick={() => toast.error("No se pudo cargar el listado.")}>Fallar</button>
    </>
  );
}

describe("ToastProvider", () => {
  it("announces success feedback that can be dismissed", async () => {
    render(
      <ToastProvider>
        <Trigger />
      </ToastProvider>,
    );

    await userEvent.click(screen.getByRole("button", { name: "Confirmar" }));

    expect(screen.getByRole("status")).toHaveTextContent("Ruta guardada correctamente.");
    await userEvent.click(screen.getByRole("button", { name: "Cerrar notificación" }));
    expect(screen.queryByText("Ruta guardada correctamente.")).not.toBeInTheDocument();
  });

  it("announces API failures assertively", async () => {
    render(
      <ToastProvider>
        <Trigger />
      </ToastProvider>,
    );

    await userEvent.click(screen.getByRole("button", { name: "Fallar" }));

    expect(screen.getByRole("alert")).toHaveTextContent("No se pudo cargar el listado.");
  });

  it("reuses the outer toast host when nested", async () => {
    render(
      <ToastProvider>
        <ToastProvider>
          <Trigger />
        </ToastProvider>
      </ToastProvider>,
    );

    await userEvent.click(screen.getByRole("button", { name: "Confirmar" }));

    expect(screen.getAllByText("Ruta guardada correctamente.")).toHaveLength(1);
    expect(screen.getAllByRole("status")).toHaveLength(1);
  });
});
