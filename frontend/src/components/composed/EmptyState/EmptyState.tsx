import type { ReactNode } from "react";
import { Heading } from "@/components/ui/Heading/Heading";
import { Paragraph } from "@/components/ui/Paragraph/Paragraph";
import styles from "./EmptyState.module.css";

export interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className={styles.root}>
      <Heading level={2}>{title}</Heading>
      <Paragraph>{description}</Paragraph>
      {action ? <div className={styles.action}>{action}</div> : null}
    </div>
  );
}
