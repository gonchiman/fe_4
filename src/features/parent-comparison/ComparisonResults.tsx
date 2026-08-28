import {
  GROWTH_STAT_KEYS,
  GROWTH_STAT_LABELS,
  type ComparisonRecord,
  type FatherId,
} from "@/domain/characters";
import { FATHERS } from "@/data/demo-game-data";
import styles from "@/features/parent-comparison/ComparisonResults.module.css";
import { RadarChart } from "@/features/parent-comparison/RadarChart";
import { Panel } from "@/components/ui/Panel";
import { StatusMessage } from "@/components/ui/StatusMessage";

interface ComparisonResultsProps {
  records: ComparisonRecord[];
  childName: string | null;
  hasChildrenForMother: boolean;
}

function fatherName(fatherId: FatherId): string {
  return FATHERS.find(({ id }) => id === fatherId)?.name ?? fatherId;
}

export function ComparisonResults({
  records,
  childName,
  hasChildrenForMother,
}: ComparisonResultsProps) {
  if (!hasChildrenForMother) {
    return (
      <Panel title="比較結果">
        <div className={styles.empty}>
          <p>この母親の子供データは未登録です。</p>
        </div>
      </Panel>
    );
  }

  if (records.length === 0) {
    return (
      <Panel title="比較結果">
        <div className={styles.empty}>
          <p>父親候補を1人以上選択してください。</p>
        </div>
      </Panel>
    );
  }

  const series = records.map((record) => ({
    record,
    label: fatherName(record.fatherId),
  }));

  return (
    <div className={styles.stack}>
      <StatusMessage tone="warning">
        構成確認用の仮データです。ゲーム内の正確な数値ではありません。
      </StatusMessage>

      <Panel title={`${childName ?? "子供"}の成長率`}>
        <RadarChart series={series} />
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <caption className="visuallyHidden">
              選択した父親候補ごとの成長率（仮データ）
            </caption>
            <thead>
              <tr>
                <th scope="col">能力</th>
                {series.map(({ label, record }) => (
                  <th scope="col" key={record.id}>
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {GROWTH_STAT_KEYS.map((stat) => (
                <tr key={stat}>
                  <th scope="row">{GROWTH_STAT_LABELS[stat]}</th>
                  {series.map(({ record }, index) => {
                    const value = record.growths[stat];
                    return (
                      <td className={styles.metricCell} key={record.id}>
                        <span
                          className={`${styles.metricBar} ${index === 0 ? "" : styles.metricBarAlternate}`}
                          style={{ width: `${Math.min(value, 100)}%` }}
                          aria-hidden="true"
                        />
                        <span className={styles.metricValue}>{value}%</span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel title="武器レベル">
        <p className={styles.weaponNote}>
          武器レベルは成長率チャートへ混ぜず、検証済みデータ導入後に別表で表示します。
        </p>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <caption className="visuallyHidden">
              選択した父親候補ごとの武器レベル
            </caption>
            <thead>
              <tr>
                <th scope="col">項目</th>
                {series.map(({ label, record }) => (
                  <th scope="col" key={record.id}>
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">継承後</th>
                {series.map(({ record }) => (
                  <td key={record.id}>未登録</td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
