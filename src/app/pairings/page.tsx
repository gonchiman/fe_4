import type { Metadata } from "next";

import { PairingPlannerTool } from "@/features/pairing-planner/PairingPlannerTool";

export const metadata: Metadata = {
  title: "カップリング編成",
  description:
    "7人の母親へ父親候補を割り当て、カップリング案をブラウザへ保存します。",
};

export default function PairingsPage() {
  return (
    <>
      <header className="pageHeader">
        <h1>カップリング編成</h1>
        <p>母親ごとに父親を選択します。未設定のままでも保存できます。</p>
      </header>

      <PairingPlannerTool />
    </>
  );
}
