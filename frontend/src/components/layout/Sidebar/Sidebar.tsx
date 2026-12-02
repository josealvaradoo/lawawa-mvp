"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { Avatar } from "@/components/ui/Avatar/Avatar";
import styles from "./Sidebar.module.css";

const navigation = [
  { href: "/", label: "Resumen" },
  { href: "/duties", label: "Turnos" },
  { href: "/routes", label: "Rutas" },
  { href: "/drivers", label: "Conductores" },
  { href: "/vehicles", label: "Vehículos" },
];

export function Sidebar() {
  const pathname = usePathname() ?? "/";

  function isActive(href: string) {
    return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");
  }

  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>
        <div className={styles.mark}>W</div>
        <div>
          <p className={styles.brandName}>WAWA B2B</p>
          <p className={styles.brandSubtitle}>Movilidad corporativa</p>
        </div>
      </div>

      <div className={styles.tenant}>
        <p className={styles.tenantLabel}>Organización</p>
        <p className={styles.tenantName}>Grupo Industrial Delta</p>
      </div>

      <nav aria-label="Navegación principal" className={styles.nav}>
        {navigation.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive(item.href) ? "page" : undefined}
            className={cn(styles.navLink, isActive(item.href) && styles.activeLink)}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <div className={styles.user}>
        <Avatar initials="AM" name="Ana Morales" />
        <div>
          <p className={styles.userName}>Ana Morales</p>
          <p className={styles.userRole}>Operadora B2B</p>
        </div>
      </div>
    </aside>
  );
}
