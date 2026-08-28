import type { ReactNode } from "react";

import styles from "@/components/ui/StatusMessage.module.css";

interface StatusMessageProps {
  children: ReactNode;
  tone?: "info" | "success" | "warning" | "error";
  live?: boolean;
}

export function StatusMessage({
  children,
  tone = "info",
  live = false,
}: StatusMessageProps) {
  return (
    <p
      className={`${styles.message} ${styles[tone]}`}
      role={live ? "status" : undefined}
    >
      {children}
    </p>
  );
}
