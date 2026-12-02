import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { RouteActionLink } from "./RouteActionLink";

function clickWithoutNavigation(link: HTMLElement) {
  link.addEventListener("click", (event) => event.preventDefault(), { once: true });
  fireEvent.click(link);
}

describe("RouteActionLink", () => {
  it("renders as a plain link with the primary variant", () => {
    render(<RouteActionLink href="/routes/new" variant="primary">+ Nueva ruta</RouteActionLink>);

    const link = screen.getByRole("link", { name: "+ Nueva ruta" });
    expect(link).toHaveAttribute("href", "/routes/new");
    expect(link).toHaveClass("bg-brand-primary");
  });

  it("does not forward a click handler", () => {
    const onClick = vi.fn();
    const legacyProps = { href: "/routes/new", onClick } as unknown as { href: string };

    render(<RouteActionLink {...legacyProps}>+ Nueva ruta</RouteActionLink>);

    const link = screen.getByRole("link", { name: "+ Nueva ruta" });
    expect(link).toHaveAttribute("href", "/routes/new");
    clickWithoutNavigation(link);
    expect(onClick).not.toHaveBeenCalled();
  });
});
