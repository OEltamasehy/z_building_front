import React from 'react';
import { Tooltip } from 'antd';

export interface BreakdownRow {
  key: string;
  label: string;
  value: number;
  /** Pre-formatted value shown at the bar's end and in the tooltip. */
  display: string;
}

interface BreakdownBarsProps {
  rows: BreakdownRow[];
  emptyText: string;
  /** Share-of-total line in the tooltip, e.g. "38% of message cost". */
  shareLabel: (pct: number) => string;
  activeKey?: string;
  onSelect?: (key: string) => void;
}

/**
 * Ranked horizontal bars for one measure across a handful of categories —
 * single series, so one hue, no legend; values sit at the bar ends.
 */
export const BreakdownBars: React.FC<BreakdownBarsProps> = ({ rows, emptyText, shareLabel, activeKey, onSelect }) => {
  const sorted = [...rows].filter((r) => r.value > 0).sort((a, b) => b.value - a.value);
  const max = sorted[0]?.value ?? 0;
  const total = sorted.reduce((sum, r) => sum + r.value, 0);

  if (!sorted.length) return <p className="breakdown-empty">{emptyText}</p>;

  return (
    <ul className="breakdown" role="list">
      {sorted.map((row) => {
        const pct = total ? Math.round((row.value / total) * 100) : 0;
        const interactive = !!onSelect;
        const Row = interactive ? 'button' : 'div';
        return (
          <li key={row.key}>
            <Tooltip title={`${row.label}: ${row.display} · ${shareLabel(pct)}`}>
              <Row
                {...(interactive ? { type: 'button' as const, onClick: () => onSelect(row.key) } : {})}
                className={`breakdown__row${interactive ? ' breakdown__row--interactive' : ''}${
                  activeKey === row.key ? ' breakdown__row--active' : ''
                }`}
              >
                <span className="breakdown__label">{row.label}</span>
                <span className="breakdown__track">
                  <span className="breakdown__bar" style={{ width: `${Math.max(2, (row.value / max) * 100)}%` }} />
                </span>
                <span className="breakdown__value">{row.display}</span>
              </Row>
            </Tooltip>
          </li>
        );
      })}
    </ul>
  );
};
