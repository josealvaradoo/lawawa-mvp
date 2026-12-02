import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AppShell } from "./AppShell";

vi.mock("next/navigation", () => ({ usePathname: () => "/drivers" }));

describe("AppShell", () => {
  it("renders navigation, topbar and page content", () => {
    render(<AppShell><p>Contenido de la vista</p></AppShell>);

    expect(screen.getByRole("link", { name: "Conductores" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByText("WAWA B2B")).toBeInTheDocument();
    expect(screen.getByText("Contenido de la vista")).toBeInTheDocument();
  });
});
