import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { FormErrorSummary } from "./FormErrorSummary";

describe("FormErrorSummary", () => {
  it("lists each invalid field and moves focus to its control", async () => {
    render(
      <>
        <input id="firstName" aria-label="Nombre" />
        <FormErrorSummary
          errors={[
            { id: "firstName", label: "Nombre", message: "El nombre es obligatorio." },
            { id: "email", label: "Correo electrónico", message: "Introduce un correo válido." },
          ]}
        />
      </>,
    );

    const summary = screen.getByRole("alert");
    expect(summary).toHaveTextContent("Revisa los campos marcados:");
    expect(screen.getByRole("link", { name: /Nombre: El nombre es obligatorio/ })).toHaveAttribute("href", "#firstName");

    await userEvent.click(screen.getByRole("link", { name: /Nombre: El nombre es obligatorio/ }));
    expect(document.getElementById("firstName")).toHaveFocus();
  });

  it("renders nothing when there are no errors", () => {
    const { container } = render(<FormErrorSummary errors={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
