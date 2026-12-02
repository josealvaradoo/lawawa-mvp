"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Button } from "@/components/ui/Button/Button";
import { cn } from "@/lib/cn";

export type ToastTone = "success" | "error" | "info";

interface Toast {
  id: number;
  tone: ToastTone;
  message: string;
  detail?: string;
}

export interface ToastApi {
  success: (message: string, detail?: string) => void;
  error: (message: string, detail?: string) => void;
  info: (message: string, detail?: string) => void;
  dismiss: (id: number) => void;
}

const ToastContext = createContext<ToastApi | null>(null);
const AUTO_DISMISS_MS = 6000;

const tones: Record<ToastTone, string> = {
  success: "border-status-active-text bg-status-active-bg text-status-active-text",
  error: "border-status-incident-text bg-status-incident-bg text-status-incident-text",
  info: "border-border-subtle bg-surface-card text-text-primary",
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const parentApi = useContext(ToastContext);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(0);
  const timers = useRef<Map<number, number>>(new Map());

  const dismiss = useCallback((id: number) => {
    const timer = timers.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timers.current.delete(id);
    }
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const push = useCallback((tone: ToastTone, message: string, detail?: string) => {
    const id = ++nextId.current;
    setToasts((current) => [...current.slice(-2), { id, tone, message, detail }]);
    const timer = window.setTimeout(() => dismiss(id), AUTO_DISMISS_MS);
    timers.current.set(id, timer);
  }, [dismiss]);

  useEffect(() => {
    const activeTimers = timers.current;
    return () => {
      activeTimers.forEach((timer) => window.clearTimeout(timer));
      activeTimers.clear();
    };
  }, []);

  const api = useMemo<ToastApi>(() => ({
    success: (message, detail) => push("success", message, detail),
    error: (message, detail) => push("error", message, detail),
    info: (message, detail) => push("info", message, detail),
    dismiss,
  }), [push, dismiss]);

  if (parentApi) return <>{children}</>;

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={cn(
              "pointer-events-auto flex items-start justify-between gap-3 rounded-card border px-3 py-2 shadow-card",
              tones[toast.tone],
            )}
            role={toast.tone === "error" ? "alert" : "status"}
            aria-live={toast.tone === "error" ? "assertive" : "polite"}
          >
            <div className="min-w-0 text-sm">
              <p className="font-semibold">{toast.message}</p>
              {toast.detail ? <p className="mt-0.5 text-xs opacity-80">{toast.detail}</p> : null}
            </div>
            <Button
              size="sm"
              variant="ghost"
              className="px-1"
              aria-label="Cerrar notificación"
              onClick={() => dismiss(toast.id)}
            >
              <span aria-hidden="true">×</span>
            </Button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const api = useContext(ToastContext);
  if (!api) throw new Error("useToast must be used inside ToastProvider");
  return api;
}
