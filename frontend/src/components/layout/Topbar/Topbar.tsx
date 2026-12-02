"use client";

import { usePathname } from "next/navigation";
import { Avatar } from "@/components/ui/Avatar/Avatar";
import styles from "./Topbar.module.css";

const moduleLabels: Record<string, string> = {
  drivers: "Conductores",
  vehicles: "Vehículos",
  routes: "Rutas",
  duties: "Turnos",
};

const newLabels: Record<string, string> = {
  drivers: "Nuevo conductor",
  vehicles: "Nuevo vehículo",
  routes: "Nueva ruta",
  duties: "Nuevo turno",
};

function breadcrumbFor(pathname: string): string {
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length === 0) return "Resumen";
  const moduleKey = segments[0];
  const moduleLabel = moduleLabels[moduleKey] ?? "Módulo";
  const last = segments[segments.length - 1];
  if (last === "new") return "Operaciones / " + moduleLabel + " / " + newLabels[moduleKey];
  if (segments.length > 1) return "Operaciones / " + moduleLabel + " / Detalle";
  return "Operaciones / " + moduleLabel;
}

export function Topbar() {
  const pathname = usePathname() ?? "/";

  return (
    <header className={styles.topbar}>
      <p className={styles.breadcrumb}>{breadcrumbFor(pathname)}</p>
      <div className={styles.actions}>
        <input type="search" aria-label="Buscar en el panel" placeholder="Buscar en el panel…" className={styles.search} />
        <span aria-hidden="true" className={styles.notification} />
        <Avatar initials="AM" name="Ana Morales" size="sm" />
      </div>
    </header>
  );
}
