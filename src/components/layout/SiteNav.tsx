"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import styles from "@/components/layout/SiteLayout.module.css";

const NAV_ITEMS = [
  { href: "/", label: "親比較" },
  { href: "/pairings", label: "カップリング編成" },
] as const;

export function SiteNav() {
  const pathname = usePathname();
  const normalizedPathname =
    pathname !== "/" ? pathname.replace(/\/+$/, "") : pathname;

  return (
    <nav className={styles.nav} aria-label="主要ナビゲーション">
      {NAV_ITEMS.map(({ href, label }) => {
        const isActive =
          normalizedPathname === href ||
          (href === "/" && normalizedPathname === "");

        return (
          <Link
            key={href}
            href={href}
            className={`${styles.navLink} ${isActive ? styles.navLinkActive : ""}`}
            aria-current={isActive ? "page" : undefined}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
