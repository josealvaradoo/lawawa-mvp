import type { ReactNode } from "react";
import { Heading } from "@/components/ui/Heading/Heading";
import { Paragraph } from "@/components/ui/Paragraph/Paragraph";
import styles from "./PageHeader.module.css";

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}

export function PageHeader({ title, subtitle, action }: PageHeaderProps) {
  return (
    <div className={styles.root}>
      <div>
        <Heading level={1}>{title}</Heading>
        {subtitle ? <Paragraph className={styles.subtitle}>{subtitle}</Paragraph> : null}
      </div>
      {action ? <div className={styles.action}>{action}</div> : null}
    </div>
  );
}
