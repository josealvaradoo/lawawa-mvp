import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppStateProvider } from "@/components/providers/AppStateProvider";
import { useAppState } from "@/hooks/useAppState";
import { DriverFormView } from "@/components/domain/drivers/DriverFormView";
import { VehicleFormView } from "@/components/domain/vehicles/VehicleFormView";
import { RouteFormView } from "@/components/domain/routes/RouteFormView";
import { DutyForm } from "@/components/domain/duties/DutyForm";
import { hasOverlappingDuty } from "@/components/domain/duties/duty-overlap";
import type { Duty } from "@/lib/types";

const root = process.cwd();
const read = (path: string) => readFileSync(join(root, path), "utf8");
const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
  const path = join(dir, entry.name);
  return entry.isDirectory() ? files(path) : entry.isFile() ? [path] : [];
});
const navigation = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: navigation.push }) }));

function Last({ pick }: { pick: "drivers" | "vehicles" | "routes" | "duties" }) {
  const state = useAppState();
  const items = state[pick];
  return <output data-testid="last">{JSON.stringify(items[items.length - 1] ?? null)}</output>;
}
const lastValue = () => JSON.parse(screen.getByTestId("last").textContent ?? "{}") as Record<string, unknown>;
const lastKeys = () => Object.keys(lastValue());
const change = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe("UI foundation contract (S3, S4, S5, S9, S10)", () => {
  it("pins the toolchain and keeps styling in Tailwind directives/CSS Modules", () => {
    const lock = JSON.parse(read("package-lock.json")) as { packages: Record<string, { version?: string }> };
    for (const [name, version] of Object.entries({
      vitest: "4.1.12", jsdom: "25.0.1", "@testing-library/react": "16.3.0",
      "@testing-library/user-event": "14.6.1", "@testing-library/jest-dom": "6.6.3",
    })) expect(lock.packages["node_modules/" + name]?.version, name).toBe(version);
    const code = [...files(join(root, "src/app")), ...files(join(root, "src/components"))].filter((p) => /\.(ts|tsx)$/.test(p));
    for (const path of code) {
      const source = readFileSync(path, "utf8");
      expect(source, path).not.toMatch(/class\s+\w+\s+extends\s+(React\.)?(Pure)?Component/);
      expect(source, path).not.toMatch(/#[\da-fA-F]{3,8}\b/);
    }
    for (const path of files(join(root, "src")).filter((p) => p.endsWith(".css"))) {
      expect(path.endsWith(".module.css") || path.endsWith("src/app/globals.css"), path).toBe(true);
    }
    expect(read("src/app/globals.css")).toMatch(/^@import "tailwindcss";\s*(?:@source "[^"]+";\s*)*@theme inline \{[\s\S]*\}\s*$/);
    expect(read("postcss.config.mjs")).toMatch(/@tailwindcss\/postcss/);
    expect(read("src/app/layout.tsx")).toMatch(/tokens\.themeRoot/);
  });

  it("gives every primitive its trio and awaits params inside Suspense", () => {
    const ui = join(root, "src/components/ui");
    for (const name of readdirSync(ui, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name)) {
      const base = join(ui, name, name);
      for (const suffix of [".tsx", ".module.css", ".test.tsx"]) expect(existsSync(base + suffix), name + suffix).toBe(true);
      const test = readFileSync(base + ".test.tsx", "utf8");
      expect(test).toMatch(/@testing-library\/react/);
      if (["Button", "Drawer", "Input", "Tabs", "Toggle"].includes(name)) expect(test).toMatch(/userEvent\./);
    }
    const detailPages = files(join(root, "src/app")).filter((p) => /\/\[id\]\/page\.tsx$/.test(p));
    expect(detailPages).toHaveLength(4);
    for (const path of detailPages) {
      const source = readFileSync(path, "utf8");
      expect(source, path).toMatch(/params:\s*Promise</);
      expect(source, path).toMatch(/await params/);
      expect(source, path).toMatch(/<Suspense\b/);
    }
  });
});

describe("form keys mirror Typegoose schemas (S8)", () => {
  beforeEach(() => { navigation.push.mockClear(); sessionStorage.clear(); });

  it("Driver", async () => {
    render(<AppStateProvider><DriverFormView /><Last pick="drivers" /></AppStateProvider>);
    for (const [label, value] of [["Nombre", "Elena"], ["Apellido", "Torres"], ["Cédula", "V-98765432"],
      ["Correo electrónico", "elena@empresa.com"], ["Teléfono", "+58 412 111 2233"]] as const) change(label, value);
    change("Fecha de nacimiento", "1991-03-12");
    fireEvent.click(screen.getByRole("button", { name: "Guardar conductor" }));
    expect(lastKeys()).toEqual(["firstName", "lastName", "birthdate", "dni", "email", "phoneNumber", "avatar", "isActive", "id"]);
  });

  it("Vehicle", () => {
    render(<AppStateProvider><VehicleFormView /><Last pick="vehicles" /></AppStateProvider>);
    for (const [label, value] of [["Nombre", "Kangoo 07"], ["Marca", "Renault"], ["Modelo", "Kangoo"],
      ["Placa", "abc-9001"], ["Capacidad máxima", "22"], ["Color", "Blanco"]] as const) change(label, value);
    fireEvent.click(screen.getByRole("button", { name: "Guardar vehículo" }));
    expect(lastKeys()).toEqual(["name", "brand", "model", "plate", "maxPassengers", "color", "isActive", "id"]);
  });

  it("Route", async () => {
    render(<AppStateProvider><RouteFormView /><Last pick="routes" /></AppStateProvider>);
    await waitFor(() => expect(screen.getByLabelText("Nombre")).toBeInTheDocument());
    change("Nombre", "Ruta probe");
    fireEvent.click(screen.getByRole("button", { name: "Guardar ruta" }));
    expect(lastKeys()).toEqual(["name", "points", "isActive", "id"]);
  });

  it("Duty", () => {
    render(<AppStateProvider><DutyForm onCancel={() => undefined} /><Last pick="duties" /></AppStateProvider>);
    change("Inicio del turno", "2026-05-23T12:00");
    change("Fin del turno", "2026-05-23T13:00");
    fireEvent.click(screen.getByRole("button", { name: "Guardar turno" }));
    expect(lastKeys()).toEqual(["routeId", "vehicleId", "driverId", "startAt", "endAt", "isActive", "id"]);
  });

  it("shows backend keys only as metadata", async () => {
    render(<AppStateProvider><RouteFormView /></AppStateProvider>);
    await waitFor(() => expect(screen.getByLabelText("Nombre")).toBeInTheDocument());
    for (const node of screen.queryAllByText("points")) expect(node).toHaveClass("font-wawa-mono");
    expect(document.querySelector('section[aria-label="points"]')).toBeNull();
  });
});

describe("duty overlap (S8)", () => {
  const active: Duty = { id: "DT-A", routeId: "RT-A", vehicleId: "VEH-A", driverId: "DRV-A",
    startAt: "2026-05-23T08:00:00", endAt: "2026-05-23T10:00:00", isActive: true };

  it("respects boundaries, inactive duties and invalid windows", () => {
    expect(hasOverlappingDuty([active], "VEH-A", "2026-05-23T09:00:00", "2026-05-23T09:30:00")).toBe(true);
    expect(hasOverlappingDuty([active], "VEH-A", active.endAt, "2026-05-23T11:00:00")).toBe(false);
    expect(hasOverlappingDuty([active], "VEH-A", "2026-05-23T09:59:59.999", "2026-05-23T10:30:00")).toBe(true);
    expect(hasOverlappingDuty([{ ...active, isActive: false }], "VEH-A", "2026-05-23T09:00", "2026-05-23T09:30")).toBe(false);
    expect(hasOverlappingDuty([active], "VEH-B", "2026-05-23T09:00", "2026-05-23T09:30")).toBe(false);
    expect(hasOverlappingDuty([active], "VEH-A", "bad-date", "2026-05-23T09:30")).toBe(false);
  });

  it("blocks a conflicting save and allows the exact end-to-start boundary", async () => {
    const user = userEvent.setup();
    render(<AppStateProvider><DutyForm onCancel={() => undefined} /><Last pick="duties" /></AppStateProvider>);
    await user.selectOptions(screen.getByLabelText("Vehículo"), "VEH-1284");
    change("Inicio del turno", "2026-05-23T08:10");
    change("Fin del turno", "2026-05-23T08:20");
    await user.click(screen.getByRole("button", { name: "Guardar turno" }));
    expect(screen.getByRole("alert")).toHaveTextContent("El vehículo seleccionado ya tiene un turno que se solapa en ese horario.");
    expect(lastValue().id).toBe("DT-8846");
    change("Inicio del turno", "2026-05-23T08:28");
    change("Fin del turno", "2026-05-23T09:00");
    await user.click(screen.getByRole("button", { name: "Guardar turno" }));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByTestId("last").textContent).toContain("2026-05-23T08:28");
  });
});
