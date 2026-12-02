import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Hint } from "./Hint";

describe("Hint", () => {
  it("renders helper text", () => {
    render(<Hint>Campo obligatorio</Hint>);

    expect(screen.getByText("Campo obligatorio")).toBeInTheDocument();
  });
});
