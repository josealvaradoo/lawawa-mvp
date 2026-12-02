import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface RouteActionLinkProps {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary";
  className?: string;
}

const variants: Record<NonNullable<RouteActionLinkProps["variant"]>, string> = {
  primary: "bg-brand-primary text-text-on-brand hover:bg-brand-primary-hover",
  secondary: "border border-border-subtle bg-surface-card text-text-primary hover:bg-surface-canvas",
};

export function RouteActionLink({
  href,
  children,
  variant = "primary",
  className,
}: RouteActionLinkProps) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex h-10 items-center justify-center gap-2 rounded-control px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus",
        variants[variant],
        className,
      )}
    >
      {children}
    </Link>
  );
}
