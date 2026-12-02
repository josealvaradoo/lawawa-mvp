import { Badge } from "@/components/ui/Badge/Badge";
import type { BadgeTone } from "@/lib/types";

export interface StatusPillProps {
  label: string;
  tone: BadgeTone;
}

export function StatusPill({ label, tone }: StatusPillProps) {
  return <Badge tone={tone}>{label}</Badge>;
}
