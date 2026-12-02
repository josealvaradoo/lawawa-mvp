import Link from "next/link";
import type { ReactNode } from "react";
import { StatusPill } from "@/components/composed/StatusPill/StatusPill";
import { Table, type TableColumn } from "@/components/ui/Table/Table";
import { formatNumber } from "@/lib/format";
import type { RouteView } from "@/lib/types";

export interface RouteTableProps {
  routes: RouteView[];
}

const columns: TableColumn[] = [
  { key: "name", header: "Ruta" },
  { key: "code", header: "Código", mono: true },
  { key: "stops", header: "Paradas", align: "right" },
  { key: "status", header: "Estado" },
  { key: "actions", header: "Acciones" },
];

export function RouteTable({ routes }: RouteTableProps) {
  const rows: Array<Record<string, ReactNode>> = routes.map((route) => ({
    name: (
      <Link href={`/routes/${route.id}`} className="font-semibold text-brand-primary hover:underline">
        {route.name}
      </Link>
    ),
    code: route.id,
    stops: <span className="tabular-nums">{formatNumber(route.points.length)}</span>,
    status: (
      <StatusPill
        label={route.isActive ? "Activa" : "Inactiva"}
        tone={route.isActive ? "active" : "offline"}
      />
    ),
    actions: (
      <Link href={`/routes/${route.id}`} className="text-xs font-semibold text-brand-primary hover:underline">
        Ver detalle
      </Link>
    ),
  }));

  return <Table caption="Listado de rutas" columns={columns} rows={rows} />;
}
