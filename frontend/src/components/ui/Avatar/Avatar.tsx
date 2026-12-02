import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import styles from "./Avatar.module.css";

export type AvatarSize = "sm" | "md" | "lg";

export interface AvatarProps extends HTMLAttributes<HTMLDivElement> {
  initials: string;
  name: string;
  size?: AvatarSize;
}

const sizes: Record<AvatarSize, string> = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-xs",
  lg: "h-18 w-18 text-base",
};

export function Avatar({ initials, name, size = "md", className, ...props }: AvatarProps) {
  return (
    <div
      role="img"
      aria-label={name}
      className={cn(styles.root, "inline-flex shrink-0 items-center justify-center rounded-pill bg-brand-tint font-bold text-brand-primary", sizes[size], className)}
      {...props}
    >
      {initials}
    </div>
  );
}
