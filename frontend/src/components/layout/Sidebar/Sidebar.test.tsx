import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Sidebar } from "./Sidebar";

vi.mock("next/navigation", () => ({ usePathname: () => "/vehicles" }));

describe("Sidebar", () => {
  it("marks the active module", () => {
    render(<Sidebar />);

    expect(screen.getByRole("link", { name: "Vehículos" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Turnos" })).toHaveAttribute("href", "/duties");
  });
});
