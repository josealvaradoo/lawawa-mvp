import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import AddStopPage from "../../../app/routes/add-stop/page";
import { AddStopView } from "./AddStopView";

const { replace } = vi.hoisted(() => ({ replace: vi.fn() }));

vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));

describe("AddStopView", () => {
  beforeEach(() => {
    replace.mockReset();
  });

  it("redirects to the route form without persisted draft state", () => {
    render(<AddStopView />);

    expect(replace).toHaveBeenCalledWith("/routes/new");
    expect(screen.getByRole("status")).toHaveTextContent("Redirigiendo al formulario de ruta…");
    expect(screen.getByRole("link", { name: "Ir al formulario" })).toHaveAttribute("href", "/routes/new");
  });

  it("renders the page as a static redirect view", () => {
    render(<AddStopPage />);

    expect(screen.getByRole("heading", { name: "Añadir parada" })).toBeInTheDocument();
  });
});
