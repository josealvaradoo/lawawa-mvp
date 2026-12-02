import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
import styles from "./Button.module.css";

export type ButtonVariant = "primary" | "secondary" | "ghost";
export type ButtonSize = "sm" | "md";

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  busy?: boolean;
  className?: string;
  children: ReactNode;
}

const variants: Record<ButtonVariant, string> = {
  primary: "bg-brand-primary text-text-on-brand hover:bg-brand-primary-hover",
  secondary: "border border-border-subtle bg-surface-card text-text-primary hover:bg-surface-canvas",
  ghost: "bg-transparent text-text-secondary hover:bg-brand-tint hover:text-brand-primary",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-9 px-3 text-xs",
  md: "h-10 px-4 text-sm",
};

export function Button({ variant = "primary", size = "md", busy = false, type = "button", className, children, disabled, ...props }: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      className={cn(styles.root, "inline-flex items-center justify-center gap-2 rounded-control font-semibold transition-colors", variants[variant], sizes[size], className)}
      {...props}
    >
      {busy ? <span aria-hidden="true" className="h-3.5 w-3.5 animate-spin rounded-pill border-2 border-current border-t-transparent" /> : null}
      {children}
    </button>
  );
}
