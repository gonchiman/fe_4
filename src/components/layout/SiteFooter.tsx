import styles from "@/components/layout/SiteLayout.module.css";

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        <p>
          非公式ファンツールです。ゲーム画像・未検証のゲーム数値は掲載していません。
        </p>
      </div>
    </footer>
  );
}
