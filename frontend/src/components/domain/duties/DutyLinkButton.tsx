import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface DutyLinkButtonProps {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary";
}

const variants = {
  primary: "bg-brand-primary text-text-on-brand hover:bg-brand-primary-hover",
  secondary: "border border-border-subtle bg-surface-card text-text-primary hover:bg-surface-canvas",
};

export function DutyLinkButton({ href, children, variant = "primary" }: DutyLinkButtonProps) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex h-10 items-center justify-center rounded-control px-4 text-sm font-semibold transition-colors",
        variants[variant],
      )}
    >
      {children}
    </Link>
  );
}
