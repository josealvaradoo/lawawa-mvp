import { Suspense, type ReactNode } from "react";
import { Sidebar } from "@/components/layout/Sidebar/Sidebar";
import { Topbar } from "@/components/layout/Topbar/Topbar";
import styles from "./AppShell.module.css";

export interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className={styles.shell}>
      <Suspense fallback={<div className={styles.sidebarFallback} />}>
        <Sidebar />
      </Suspense>
      <div className={styles.content}>
        <Suspense fallback={<div className={styles.topbarFallback} />}>
          <Topbar />
        </Suspense>
        <main className={styles.main}>{children}</main>
      </div>
    </div>
  );
}
