"use client";

import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import styles from "./Toggle.module.css";

export interface ToggleProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> {
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}

export function Toggle({ label, checked, onChange, className, ...props }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-label={label}
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(styles.root, "relative inline-flex h-6 w-11 items-center rounded-pill transition-colors", checked ? "bg-brand-primary" : "bg-status-offline-bg", className)}
      {...props}
    >
      <span className={cn(styles.knob, "h-4 w-4 rounded-pill bg-surface-card", checked ? styles.knobOn : null)} />
    </button>
  );
}
