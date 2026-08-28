import type { ReactNode } from "react";

import styles from "@/components/ui/Panel.module.css";

interface PanelProps {
  title: string;
  children: ReactNode;
  actions?: ReactNode;
  className?: string;
}

export function Panel({ title, children, actions, className = "" }: PanelProps) {
  return (
    <section className={`${styles.panel} ${className}`}>
      <header className={styles.heading}>
        <h2 className={styles.title}>{title}</h2>
        {actions}
      </header>
      <div className={styles.body}>{children}</div>
    </section>
  );
}
