import Link from "next/link";

import { SiteNav } from "@/components/layout/SiteNav";
import styles from "@/components/layout/SiteLayout.module.css";

export function SiteHeader() {
  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <Link className={styles.brand} href="/">
          FE4 Pairing Lab
        </Link>
        <SiteNav />
      </div>
    </header>
  );
}
