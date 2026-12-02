import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const read = (path: string) => readFileSync(join(root, path), "utf8");
const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
  const path = join(dir, entry.name);
  return entry.isDirectory() ? files(path) : entry.isFile() ? [path] : [];
});

describe("UI foundation contract", () => {
  it("pins the toolchain and keeps styling in Tailwind directives/CSS Modules", () => {
    const pkg = JSON.parse(read("package.json")) as { dependencies: Record<string, string>; devDependencies: Record<string, string> };
    expect(pkg.dependencies["@tanstack/react-query"]).toBeDefined();
    for (const name of ["vitest", "jsdom", "@testing-library/react", "@testing-library/user-event", "@testing-library/jest-dom"]) {
      expect(pkg.devDependencies[name], name).toBeDefined();
    }
    const code = [...files(join(root, "src/app")), ...files(join(root, "src/components"))].filter((p) => /\.(ts|tsx)$/.test(p));
    for (const path of code) {
      const source = readFileSync(path, "utf8");
      const classComponents = [...source.matchAll(/class\s+(\w+)\s+extends\s+(React\.)?(Pure)?Component/g)].map((match) => match[1]);
      expect(classComponents.every((name) => name.endsWith("ErrorBoundary")), path).toBe(true);
      expect(source, path).not.toMatch(/#[\da-fA-F]{3,8}\b/);
    }
    for (const path of files(join(root, "src")).filter((p) => p.endsWith(".css"))) {
      expect(path.endsWith(".module.css") || path.endsWith("src/app/globals.css"), path).toBe(true);
    }
    expect(read("src/app/globals.css")).toMatch(/@theme inline/);
    expect(read("src/app/layout.tsx")).toMatch(/tokens\.themeRoot/);
    expect(read("src/app/layout.tsx")).toMatch(/QueryProvider/);
  });

  it("gives every primitive its trio and awaits params inside Suspense", () => {
    const ui = join(root, "src/components/ui");
    for (const name of readdirSync(ui, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name)) {
      const base = join(ui, name, name);
      for (const suffix of [".tsx", ".module.css", ".test.tsx"]) expect(existsSync(base + suffix), name + suffix).toBe(true);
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

  it("uses new service-layer types and query hooks instead of fixtures", () => {
    const types = read("src/lib/types.ts");
    for (const symbol of ["DriverView", "VehicleView", "RouteView", "DutyView"]) expect(types).toContain(symbol);
    const models = [["drivers", "driver"], ["vehicles", "vehicle"], ["routes", "route"], ["duties", "duty"]];
    for (const [hookFolder, libFolder] of models) {
      expect(existsSync(join(root, "src/hooks", hookFolder)), hookFolder).toBe(true);
      expect(existsSync(join(root, "src/lib", libFolder)), libFolder).toBe(true);
    }
    const sourceFiles = files(join(root, "src"));
    for (const path of sourceFiles.filter((p) => /\.(ts|tsx)$/.test(p) && !p.endsWith("ui-contract.regression.test.tsx"))) {
      const source = readFileSync(path, "utf8");
      expect(source, path).not.toMatch(/useAppState/);
      expect(source, path).not.toMatch(/AppStateProvider/);
      expect(source, path).not.toMatch(/@\/lib\/mock-data/);
    }
  });
});
