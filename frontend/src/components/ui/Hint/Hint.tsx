import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
import styles from "./Hint.module.css";

export interface HintProps extends HTMLAttributes<HTMLParagraphElement> {
  children: ReactNode;
}

export function Hint({ className, children, ...props }: HintProps) {
  return <p className={cn(styles.root, "text-xs text-text-muted", className)} {...props}>{children}</p>;
}
