import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Topbar } from "./Topbar";

vi.mock("next/navigation", () => ({ usePathname: () => "/routes/new" }));

describe("Topbar", () => {
  it("renders the breadcrumb and Spanish search hint", () => {
    render(<Topbar />);

    expect(screen.getByText("Operaciones / Rutas / Nueva ruta")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Buscar en el panel…")).toBeInTheDocument();
  });
});
