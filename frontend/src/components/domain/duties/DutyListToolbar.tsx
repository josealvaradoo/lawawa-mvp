import { Tabs, type TabItem } from "@/components/ui/Tabs/Tabs";

export type DutyStatusFilter = "all" | "active" | "inactive";

export interface DutyListToolbarProps {
  query: string;
  onQueryChange: (query: string) => void;
  status: DutyStatusFilter;
  onStatusChange: (status: DutyStatusFilter) => void;
}

const statusItems: TabItem[] = [
  { id: "all", label: "Todos", content: null },
  { id: "active", label: "Activos", content: null },
  { id: "inactive", label: "Inactivos", content: null },
];

export function DutyListToolbar({ query, onQueryChange, status, onStatusChange }: DutyListToolbarProps) {
  return (
    <div className="flex flex-col gap-4 rounded-card border border-border-subtle bg-surface-card p-4 shadow-card">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="w-full lg:max-w-sm">
          <label htmlFor="duty-search" className="text-xs font-semibold text-text-secondary">
            Buscar turno
          </label>
          <input
            id="duty-search"
            type="search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="ID, ruta, conductor o vehículo…"
            className="mt-1 h-10 w-full rounded-control border border-border-subtle bg-surface-card px-3 text-sm text-text-primary placeholder:text-text-muted"
          />
        </div>
        <p className="text-xs text-text-muted">Filtra por el estado activo del turno.</p>
      </div>
      <Tabs items={statusItems} value={status} onChange={(next) => onStatusChange(next as DutyStatusFilter)} />
    </div>
  );
}
