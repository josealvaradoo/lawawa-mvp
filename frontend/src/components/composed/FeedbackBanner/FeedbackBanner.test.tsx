import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { FeedbackBanner } from "./FeedbackBanner";

describe("FeedbackBanner", () => {
  it("announces loading feedback as a polite status", () => {
    render(<FeedbackBanner tone="loading">Guardando turno…</FeedbackBanner>);

    const banner = screen.getByRole("status");
    expect(banner).toHaveTextContent("Guardando turno…");
    expect(banner).toHaveAttribute("aria-busy", "true");
  });

  it("announces errors assertively and offers a retry action", async () => {
    const onRetry = vi.fn();
    render(
      <FeedbackBanner tone="error" onRetry={onRetry}>
        No se pudo guardar el vehículo.
      </FeedbackBanner>,
    );

    const banner = screen.getByRole("alert");
    expect(banner).toHaveTextContent("No se pudo guardar el vehículo.");

    await userEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("uses a non-alert live region for success feedback", () => {
    render(<FeedbackBanner tone="success">Conductor guardado correctamente.</FeedbackBanner>);

    expect(screen.getByRole("status")).toHaveTextContent("Conductor guardado correctamente.");
  });
});
