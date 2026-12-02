import type { ReactNode } from "react";
import { FormField } from "@/components/composed/FormField/FormField";

export interface DriverFieldProps {
  label: string;
  schemaKey: string;
  hint?: string;
  children: ReactNode;
}

export function DriverField({ label, schemaKey, hint, children }: DriverFieldProps) {
  return (
    <FormField label={label} schemaKey={schemaKey} hint={hint}>
      <div className="text-sm text-text-primary">{children}</div>
    </FormField>
  );
}
