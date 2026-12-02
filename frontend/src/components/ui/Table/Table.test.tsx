import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Table } from "./Table";

describe("Table", () => {
  it("renders a captioned table with headers and cells", () => {
    render(
      <Table
        caption="Conductores"
        columns={[{ key: "name", header: "Conductor" }, { key: "phone", header: "Teléfono", mono: true }]}
        rows={[{ name: "Carlos Ramírez", phone: "+58 412 884 2190" }]}
      />,
    );

    expect(screen.getByRole("table", { name: "Conductores" })).toBeInTheDocument();
    const header = screen.getByRole("columnheader", { name: "Conductor" });
    expect(header).toBeInTheDocument();
    expect(header).toHaveClass("uppercase");
    expect(screen.getByText("+58 412 884 2190")).toBeInTheDocument();
  });
});
