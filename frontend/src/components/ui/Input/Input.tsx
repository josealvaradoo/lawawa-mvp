"use client";

import { useId, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { Hint } from "@/components/ui/Hint/Hint";
import { Label } from "@/components/ui/Label/Label";
import styles from "./Input.module.css";

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "id"> {
  id?: string;
  label: string;
  hint?: string;
  error?: string;
  mono?: boolean;
  wrapperClassName?: string;
  hideLabel?: boolean;
}

export function Input({ id, label, hint, error, mono = false, wrapperClassName, hideLabel = false, className, "aria-describedby": ariaDescribedBy, "aria-invalid": ariaInvalid, ...props }: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = hint ? inputId + "-hint" : undefined;
  const errorId = error ? inputId + "-error" : undefined;
  const describedBy = [ariaDescribedBy, hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn(styles.field, wrapperClassName)}>
      <Label htmlFor={inputId} className={hideLabel ? "sr-only" : undefined}>{label}</Label>
      <input
        id={inputId}
        aria-invalid={error ? true : ariaInvalid}
        aria-describedby={describedBy}
        className={cn(styles.input, "h-10 w-full rounded-control border border-border-subtle bg-surface-card px-3 text-sm text-text-primary placeholder:text-text-muted", mono && "font-wawa-mono tabular-nums", error && styles.invalid, className)}
        {...props}
      />
      {hint ? <Hint id={hintId}>{hint}</Hint> : null}
      {error ? <p id={errorId} className="text-xs text-status-incident-text">{error}</p> : null}
    </div>
  );
}
