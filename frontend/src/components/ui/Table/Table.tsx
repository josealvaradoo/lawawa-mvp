import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import styles from "./Table.module.css";

export interface TableColumn {
  key: string;
  header: string;
  mono?: boolean;
  align?: "left" | "right";
}

export interface TableProps {
  caption: string;
  columns: TableColumn[];
  rows: Array<Record<string, ReactNode>>;
  className?: string;
}

export function Table({ caption, columns, rows, className }: TableProps) {
  return (
    <div className={cn(styles.wrapper, "overflow-hidden rounded-card border border-border-subtle bg-surface-card shadow-card", className)}>
      <table className="w-full border-collapse text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-surface-canvas">
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={cn(
                  "px-5 py-3 text-xs font-semibold uppercase tracking-wider text-text-secondary",
                  column.align === "right" ? "text-right" : "text-left",
                )}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex} className={styles.row}>
              {columns.map((column) => (
                <td
                  key={column.key}
                  className={cn(
                    "px-5 py-4 text-text-primary",
                    column.mono && "font-wawa-mono tabular-nums",
                    column.align === "right" ? "text-right" : "text-left",
                  )}
                >
                  {row[column.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
