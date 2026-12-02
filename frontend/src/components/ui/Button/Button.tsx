import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
import styles from "./Button.module.css";

export type ButtonVariant = "primary" | "secondary" | "ghost";
export type ButtonSize = "sm" | "md";

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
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

export function Button({ variant = "primary", size = "md", type = "button", className, children, ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(styles.root, "inline-flex items-center justify-center gap-2 rounded-control font-semibold transition-colors", variants[variant], sizes[size], className)}
      {...props}
    >
      {children}
    </button>
  );
}
