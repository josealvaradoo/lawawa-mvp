import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
import styles from "./Heading.module.css";

export type HeadingLevel = 1 | 2 | 3;

export interface HeadingProps extends HTMLAttributes<HTMLHeadingElement> {
  level?: HeadingLevel;
  children: ReactNode;
}

const levels: Record<HeadingLevel, string> = {
  1: "text-2xl font-bold tracking-tight",
  2: "text-lg font-semibold",
  3: "text-base font-semibold",
};

export function Heading({ level = 1, className, children, ...props }: HeadingProps) {
  const classes = cn(styles.root, "text-text-primary", levels[level], className);

  if (level === 1) return <h1 className={classes} {...props}>{children}</h1>;
  if (level === 2) return <h2 className={classes} {...props}>{children}</h2>;
  return <h3 className={classes} {...props}>{children}</h3>;
}
