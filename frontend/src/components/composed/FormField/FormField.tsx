import type { ReactNode } from "react";
import { Hint } from "@/components/ui/Hint/Hint";
import { Label } from "@/components/ui/Label/Label";
import styles from "./FormField.module.css";

export interface FormFieldProps {
  label: string;
  schemaKey: string;
  hint?: string;
  children: ReactNode;
}

export function FormField({ label, schemaKey, hint, children }: FormFieldProps) {
  return (
    <div className={styles.root}>
      <div className={styles.heading}>
        <Label>{label}</Label>
        <span className="font-wawa-mono text-text-muted">{schemaKey}</span>
      </div>
      {children}
      {hint ? <Hint>{hint}</Hint> : null}
    </div>
  );
}
