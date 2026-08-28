import type { Metadata } from "next";
import { Suspense } from "react";

import { ParentComparisonTool } from "@/features/parent-comparison/ParentComparisonTool";

export const metadata: Metadata = {
  title: "親比較",
  description:
    "母親を固定し、複数の父親候補を選んで子供の成長率を比較します。",
};

export default function ParentComparisonPage() {
  return (
    <>
      <header className="pageHeader">
        <h1>親比較</h1>
        <p>母親と父親候補を選び、子供の成長傾向を並べて確認します。</p>
      </header>

      <Suspense fallback={<div className="toolFallback">比較画面を準備中…</div>}>
        <ParentComparisonTool />
      </Suspense>
    </>
  );
}
