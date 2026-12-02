import { cn } from "@/lib/cn";
import { Card } from "@/components/ui/Card/Card";
import { Hint } from "@/components/ui/Hint/Hint";
import styles from "./KpiCard.module.css";

export interface KpiCardProps {
  label: string;
  value: string | number;
  foot?: string;
  tone?: "brand" | "active" | "pending" | "incident";
}

const accents: Record<NonNullable<KpiCardProps["tone"]>, string> = {
  brand: styles.brand,
  active: styles.active,
  pending: styles.pending,
  incident: styles.incident,
};

export function KpiCard({ label, value, foot, tone = "brand" }: KpiCardProps) {
  return (
    <Card className={styles.card}>
      <span aria-hidden="true" className={cn(styles.accent, accents[tone])} />
      <div className={styles.body}>
        <p className={styles.label}>{label}</p>
        <div className={styles.valueRow}>
          <span className="font-wawa-mono text-2xl font-bold tabular-nums text-text-primary">{value}</span>
          {foot ? <Hint className={styles.foot}>{foot}</Hint> : null}
        </div>
      </div>
    </Card>
  );
}
