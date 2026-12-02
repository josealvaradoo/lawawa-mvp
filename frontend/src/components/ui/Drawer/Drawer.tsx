"use client";

import { useEffect, useId, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button/Button";
import { Heading } from "@/components/ui/Heading/Heading";
import styles from "./Drawer.module.css";

export type DrawerWidth = "sm" | "md" | "lg";

export interface DrawerProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  width?: DrawerWidth;
}

const widths: Record<DrawerWidth, string> = {
  sm: "w-[480px]",
  md: "w-[520px]",
  lg: "w-[560px]",
};

export function Drawer({ open, title, onClose, children, footer, width = "md" }: DrawerProps) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className={styles.root}>
      <div className={styles.overlay} aria-hidden="true" onClick={onClose} />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cn(styles.panel, "fixed inset-y-0 right-0 flex flex-col bg-surface-card shadow-drawer", widths[width])}
      >
        <header className={styles.header}>
          <div>
            <Heading level={2} id={titleId}>{title}</Heading>
          </div>
          <Button variant="ghost" size="sm" aria-label="Cerrar" onClick={onClose}>×</Button>
        </header>
        <div className={styles.body}>{children}</div>
        {footer ? <footer className={styles.footer}>{footer}</footer> : null}
      </aside>
    </div>
  );
}
