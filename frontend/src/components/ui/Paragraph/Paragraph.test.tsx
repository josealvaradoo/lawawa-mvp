import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Paragraph } from "./Paragraph";

describe("Paragraph", () => {
  it("renders a paragraph with its text", () => {
    render(<Paragraph>Gestiona licencias y cumplimiento.</Paragraph>);

    expect(screen.getByText("Gestiona licencias y cumplimiento.").tagName).toBe("P");
  });
});
