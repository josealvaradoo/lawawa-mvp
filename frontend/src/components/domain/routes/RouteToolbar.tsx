import { Input } from "@/components/ui/Input/Input";
import { Toggle } from "@/components/ui/Toggle/Toggle";
import { RouteActionLink } from "./RouteActionLink";

export interface RouteToolbarProps {
  query: string;
  onQueryChange: (value: string) => void;
  onlyActive: boolean;
  onOnlyActiveChange: (value: boolean) => void;
}

export function RouteToolbar({
  query,
  onQueryChange,
  onlyActive,
  onOnlyActiveChange,
}: RouteToolbarProps) {
  return (
    <div className="flex flex-col gap-4 rounded-card border border-border-subtle bg-surface-card p-4 shadow-card md:flex-row md:items-end md:justify-between">
      <div className="w-full md:max-w-xs">
        <Input
          label="Buscar ruta"
          placeholder="Buscar por nombre o código"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
        />
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <Toggle
            label="Mostrar solo rutas activas"
            checked={onlyActive}
            onChange={onOnlyActiveChange}
          />
          <span className="text-xs font-semibold text-text-secondary">Solo activas</span>
        </div>
        <RouteActionLink href="/routes/new">+ Nueva ruta</RouteActionLink>
      </div>
    </div>
  );
}
