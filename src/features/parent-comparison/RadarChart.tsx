import { useId } from "react";

import {
  GROWTH_STAT_KEYS,
  GROWTH_STAT_LABELS,
  type ComparisonRecord,
} from "@/domain/characters";
import styles from "@/features/parent-comparison/RadarChart.module.css";

const VIEWBOX_SIZE = 320;
const CENTER = VIEWBOX_SIZE / 2;
const RADIUS = 100;
const LABEL_RADIUS = 122;

interface RadarChartSeries {
  label: string;
  record: ComparisonRecord;
}

interface RadarChartProps {
  series: RadarChartSeries[];
}

function polarPoint(index: number, radius: number) {
  const angle = -Math.PI / 2 + (Math.PI * 2 * index) / GROWTH_STAT_KEYS.length;
  return {
    x: CENTER + Math.cos(angle) * radius,
    y: CENTER + Math.sin(angle) * radius,
  };
}

function polygonPoints(radius: number): string {
  return GROWTH_STAT_KEYS.map((_, index) => {
    const point = polarPoint(index, radius);
    return `${point.x},${point.y}`;
  }).join(" ");
}

function seriesPoints(record: ComparisonRecord, scaleMax: number): string {
  return GROWTH_STAT_KEYS.map((stat, index) => {
    const value = Math.min(record.growths[stat], scaleMax);
    const point = polarPoint(index, (value / scaleMax) * RADIUS);
    return `${point.x},${point.y}`;
  }).join(" ");
}

export function RadarChart({ series }: RadarChartProps) {
  const titleId = useId();
  const descriptionId = useId();
  const maxValue = Math.max(
    100,
    ...series.flatMap(({ record }) =>
      GROWTH_STAT_KEYS.map((stat) => record.growths[stat]),
    ),
  );
  const scaleMax = Math.ceil(maxValue / 25) * 25;

  return (
    <figure className={styles.figure}>
      <svg
        className={styles.chart}
        viewBox={`0 0 ${VIEWBOX_SIZE} ${VIEWBOX_SIZE}`}
        role="img"
        aria-labelledby={`${titleId} ${descriptionId}`}
      >
        <title id={titleId}>子供の成長率比較レーダーチャート</title>
        <desc id={descriptionId}>
          選択した父親候補ごとの仮の成長率を比較します。正確な数値は直後の表でも確認できます。
        </desc>

        {[0.25, 0.5, 0.75, 1].map((level) => (
          <polygon
            key={level}
            className={styles.grid}
            points={polygonPoints(RADIUS * level)}
          />
        ))}

        {GROWTH_STAT_KEYS.map((stat, index) => {
          const axisEnd = polarPoint(index, RADIUS);
          const labelPoint = polarPoint(index, LABEL_RADIUS);
          const textAnchor =
            Math.abs(labelPoint.x - CENTER) < 4
              ? "middle"
              : labelPoint.x < CENTER
                ? "end"
                : "start";

          return (
            <g key={stat}>
              <line
                className={styles.axis}
                x1={CENTER}
                y1={CENTER}
                x2={axisEnd.x}
                y2={axisEnd.y}
              />
              <text
                className={styles.axisLabel}
                x={labelPoint.x}
                y={labelPoint.y}
                textAnchor={textAnchor}
                dominantBaseline="middle"
              >
                {GROWTH_STAT_LABELS[stat]}
              </text>
            </g>
          );
        })}

        {series.map(({ label, record }, index) => (
          <g key={record.id} aria-label={label}>
            <polygon
              className={index === 0 ? styles.seriesA : styles.seriesB}
              points={seriesPoints(record, scaleMax)}
            />
            {GROWTH_STAT_KEYS.map((stat, statIndex) => {
              const point = polarPoint(
                statIndex,
                (Math.min(record.growths[stat], scaleMax) / scaleMax) * RADIUS,
              );
              return (
                <circle
                  key={stat}
                  className={index === 0 ? styles.markerA : styles.markerB}
                  cx={point.x}
                  cy={point.y}
                  r="2.5"
                />
              );
            })}
          </g>
        ))}
      </svg>

      <ul className={styles.legend} aria-label="比較候補">
        {series.map(({ label, record }, index) => (
          <li className={styles.legendItem} key={record.id}>
            <span
              className={`${styles.legendLine} ${index === 0 ? "" : styles.legendLineDashed}`}
              aria-hidden="true"
            />
            {index === 0 ? "実線" : "破線"}: {label}
          </li>
        ))}
      </ul>
    </figure>
  );
}
