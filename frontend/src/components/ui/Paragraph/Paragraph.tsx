import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
import styles from "./Paragraph.module.css";

export type ParagraphTone = "primary" | "secondary" | "muted";

export interface ParagraphProps extends HTMLAttributes<HTMLParagraphElement> {
  tone?: ParagraphTone;
  children: ReactNode;
}

const tones: Record<ParagraphTone, string> = {
  primary: "text-text-primary",
  secondary: "text-text-secondary",
  muted: "text-text-muted",
};

export function Paragraph({ tone = "secondary", className, children, ...props }: ParagraphProps) {
  return <p className={cn(styles.root, "text-sm", tones[tone], className)} {...props}>{children}</p>;
}
