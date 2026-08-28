import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import styles from "@/components/layout/SiteLayout.module.css";

import "@/app/globals.css";

export const metadata: Metadata = {
  title: {
    default: "FE4 Pairing Lab",
    template: "%s | FE4 Pairing Lab",
  },
  description:
    "『ファイアーエムブレム 聖戦の系譜』の親比較とカップリング編成を試せる非公式ファンツール。",
  applicationName: "FE4 Pairing Lab",
  category: "games",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "light",
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="ja">
      <body>
        <a className="skipLink" href="#main-content">
          本文へ移動
        </a>
        <div className={styles.shell}>
          <SiteHeader />
          <main className={styles.main} id="main-content">
            {children}
          </main>
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
