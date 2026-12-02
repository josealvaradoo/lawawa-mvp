import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button/Button";
import { cn } from "@/lib/cn";

export type FeedbackTone = "loading" | "success" | "error" | "warning" | "info";

export interface FeedbackBannerProps {
  tone: FeedbackTone;
  children: ReactNode;
  title?: string;
  onRetry?: () => void;
}

const tones: Record<FeedbackTone, string> = {
  loading: "border-border-subtle bg-surface-canvas text-text-secondary",
  success: "border-status-active-text bg-status-active-bg text-status-active-text",
  error: "border-status-incident-text bg-status-incident-bg text-status-incident-text",
  warning: "border-status-pending-text bg-status-pending-bg text-status-pending-text",
  info: "border-border-subtle bg-brand-tint text-text-primary",
};

export function FeedbackBanner({ tone, children, title, onRetry }: FeedbackBannerProps) {
  const isUrgent = tone === "error" || tone === "warning";

  return (
    <div
      className={cn(
        "flex flex-wrap items-start justify-between gap-3 rounded-control border px-3 py-2 text-sm",
        tones[tone],
      )}
      role={isUrgent ? "alert" : "status"}
      aria-live={isUrgent ? "assertive" : "polite"}
      aria-busy={tone === "loading" ? true : undefined}
    >
      <div className="min-w-0 space-y-0.5">
        {title ? <p className="font-semibold">{title}</p> : null}
        <div>{children}</div>
      </div>
      {onRetry ? (
        <Button size="sm" variant="secondary" onClick={onRetry}>Reintentar</Button>
      ) : null}
    </div>
  );
}
