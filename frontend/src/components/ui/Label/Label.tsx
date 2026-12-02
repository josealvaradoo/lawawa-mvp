import type { LabelHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
import styles from "./Label.module.css";

export interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  required?: boolean;
  children: ReactNode;
}

export function Label({ required = false, className, children, ...props }: LabelProps) {
  return (
    <label className={cn(styles.root, "text-xs font-semibold text-text-secondary", className)} {...props}>
      {children}
      {required ? <span className="text-status-incident-text" aria-hidden="true"> *</span> : null}
    </label>
  );
}
