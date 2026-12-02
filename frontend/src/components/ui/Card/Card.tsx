import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Heading } from "@/components/ui/Heading/Heading";
import styles from "./Card.module.css";

export interface CardProps extends HTMLAttributes<HTMLElement> {
  title?: string;
  children: ReactNode;
}

export function Card({ title, className, children, ...props }: CardProps) {
  return (
    <section className={cn(styles.root, "rounded-card border border-border-subtle bg-surface-card p-6 shadow-card", className)} {...props}>
      {title ? <Heading level={3} className="mb-4">{title}</Heading> : null}
      {children}
    </section>
  );
}
