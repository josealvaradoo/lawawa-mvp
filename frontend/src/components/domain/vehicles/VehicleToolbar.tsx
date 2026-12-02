"use client";

import { useId } from "react";
import { Input } from "@/components/ui/Input/Input";
import { Label } from "@/components/ui/Label/Label";
import type { VehicleStatusFilter } from "./vehicle-presentation";

export interface VehicleToolbarProps {
  query: string;
  onQueryChange: (query: string) => void;
  status: VehicleStatusFilter;
  onStatusChange: (status: VehicleStatusFilter) => void;
}

export function VehicleToolbar({ query, onQueryChange, status, onStatusChange }: VehicleToolbarProps) {
  const statusId = useId();

  return (
    <div className="flex flex-col gap-4 rounded-card border border-border-subtle bg-surface-card p-4 shadow-card md:flex-row md:items-end md:justify-between">
      <Input
        label="Buscar vehículos"
        placeholder="Nombre, marca, modelo, color o placa"
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        wrapperClassName="w-full md:max-w-sm"
      />
      <div className="flex flex-col gap-1">
        <Label htmlFor={statusId}>Estado</Label>
        <select
          id={statusId}
          value={status}
          onChange={(event) => onStatusChange(event.target.value as VehicleStatusFilter)}
          className="h-10 rounded-control border border-border-subtle bg-surface-card px-3 text-sm text-text-primary"
        >
          <option value="all">Todos los estados</option>
          <option value="active">Activos</option>
          <option value="inactive">Inactivos</option>
        </select>
      </div>
    </div>
  );
}
