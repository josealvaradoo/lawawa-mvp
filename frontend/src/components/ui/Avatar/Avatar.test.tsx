import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Avatar } from "./Avatar";

describe("Avatar", () => {
  it("renders initials with an accessible name", () => {
    render(<Avatar initials="CR" name="Carlos Ramírez" />);

    expect(screen.getByRole("img", { name: "Carlos Ramírez" })).toHaveTextContent("CR");
  });
});
