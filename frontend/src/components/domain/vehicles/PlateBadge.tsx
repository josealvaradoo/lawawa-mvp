import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { Badge } from "@/components/ui/Badge/Badge";

export interface PlateBadgeProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  plate: string;
}

export function PlateBadge({ plate, className, ...props }: PlateBadgeProps) {
  return (
    <Badge tone="brand" className={cn("font-wawa-mono text-xs font-medium tracking-wider", className)} {...props}>
      {plate}
    </Badge>
  );
}
