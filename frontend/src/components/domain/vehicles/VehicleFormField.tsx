"use client";

import { useId } from "react";
import { cn } from "@/lib/cn";
import { FormField } from "@/components/composed/FormField/FormField";
import { normalizePlate } from "./vehicle-presentation";

export interface VehicleFormFieldProps {
  label: string;
  schemaKey: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  error?: string;
  type?: "text" | "number";
  mono?: boolean;
  uppercase?: boolean;
  min?: number;
}

export function VehicleFormField({
  label,
  schemaKey,
  value,
  onChange,
  hint,
  error,
  type = "text",
  mono = false,
  uppercase = false,
  min,
}: VehicleFormFieldProps) {
  const errorId = useId();

  return (
    <FormField label={label} schemaKey={schemaKey} hint={hint}>
      <input
        aria-label={label}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={cn(
          "h-10 w-full rounded-control border border-border-subtle bg-surface-card px-3 text-sm text-text-primary placeholder:text-text-muted",
          error && "border-status-incident-text",
          mono && "font-wawa-mono tabular-nums",
          type === "number" && "tabular-nums",
        )}
        name={schemaKey}
        type={type}
        value={value}
        min={type === "number" ? min : undefined}
        step={type === "number" ? 1 : undefined}
        onChange={(event) => onChange(uppercase ? normalizePlate(event.target.value) : event.target.value)}
      />
      {error ? <p id={errorId} role="alert" className="text-xs text-status-incident-text">{error}</p> : null}
    </FormField>
  );
}
