import { cloneElement, isValidElement, useId, type ReactElement, type ReactNode } from "react";
import { Hint } from "@/components/ui/Hint/Hint";
import { Label } from "@/components/ui/Label/Label";
import styles from "./FormField.module.css";

export interface FormFieldProps {
  label: string;
  schemaKey: string;
  hint?: string;
  error?: string;
  controlId?: string;
  children: ReactNode;
}

type ControlProps = {
  id?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
};

export function FormField({ label, schemaKey, hint, error, controlId, children }: FormFieldProps) {
  const generatedId = useId();
  const child = isValidElement(children) ? (children as ReactElement<ControlProps>) : null;
  const fieldId = child?.props.id ?? controlId ?? generatedId;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  const fieldDescriptions = [hintId, errorId].filter(Boolean).join(" ");
  const describedBy = [child?.props["aria-describedby"], fieldDescriptions].filter(Boolean).join(" ") || undefined;

  const control = child
    ? cloneElement(child, {
      "aria-describedby": describedBy,
      "aria-invalid": error ? true : child.props["aria-invalid"],
    })
    : children;

  return (
    <div className={styles.root}>
      <div className={styles.heading}>
        <Label htmlFor={fieldId}>{label}</Label>
        <span className="font-wawa-mono text-text-muted">{schemaKey}</span>
      </div>
      {control}
      {hint ? <Hint id={hintId}>{hint}</Hint> : null}
      {error ? (
        <p id={errorId} className="text-xs text-status-incident-text" role="alert">{error}</p>
      ) : null}
    </div>
  );
}
