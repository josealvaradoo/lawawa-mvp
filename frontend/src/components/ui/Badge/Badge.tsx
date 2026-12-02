import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { BadgeTone } from "@/lib/types";
import styles from "./Badge.module.css";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  children: ReactNode;
}

const tones: Record<BadgeTone, string> = {
  active: "bg-status-active-bg text-status-active-text",
  pending: "bg-status-pending-bg text-status-pending-text",
  incident: "bg-status-incident-bg text-status-incident-text",
  offline: "bg-status-offline-bg text-status-offline-text",
  info: "bg-status-info-bg text-status-info-text",
  brand: "bg-brand-tint text-brand-primary",
};

export function Badge({ tone = "offline", className, children, ...props }: BadgeProps) {
  return (
    <span className={cn(styles.root, "inline-flex items-center gap-1.5 rounded-pill px-2.5 py-0.5 text-xs font-semibold", tones[tone], className)} {...props}>
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-pill bg-current" />
      {children}
    </span>
  );
}
