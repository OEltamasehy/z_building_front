import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';

export interface ChartSeries {
  key: string;
  label: string;
  /** CSS colour, usually a var(--rs-chart-*) token so dark mode gets its own step. */
  color: string;
}

export interface ChartPoint {
  label: string;
  /** Full label for the tooltip (e.g. "March 2026"). */
  title: string;
  values: Record<string, number>;
}

interface TimeSeriesChartProps {
  type: 'bar' | 'line';
  series: ChartSeries[];
  data: ChartPoint[];
  formatValue: (v: number) => string;
  formatAxis: (v: number) => string;
  height?: number;
  ariaLabel: string;
}

const PAD = { top: 12, right: 8, bottom: 26, left: 52 };

function niceMax(max: number) {
  if (max <= 0) return 1;
  const exp = Math.pow(10, Math.floor(Math.log10(max)));
  const f = max / exp;
  const nice = f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10;
  return nice * exp;
}

/**
 * Small dependency-free chart: one y-axis, recessive grid, thin marks with
 * rounded data ends, and a column-wide hover target with a tooltip.
 * Always rendered LTR — time reads left→right in both languages.
 */
export const TimeSeriesChart: React.FC<TimeSeriesChartProps> = ({
  type,
  series,
  data,
  formatValue,
  formatAxis,
  height = 240,
  ariaLabel,
}) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [hover, setHover] = useState<number | null>(null);

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    ro.observe(el);
    setWidth(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  const { yMax, ticks } = useMemo(() => {
    const max = Math.max(0, ...data.flatMap((d) => series.map((s) => d.values[s.key] ?? 0)));
    const top = niceMax(max);
    return { yMax: top, ticks: [0, 0.25, 0.5, 0.75, 1].map((f) => f * top) };
  }, [data, series]);

  const innerW = Math.max(0, width - PAD.left - PAD.right);
  const innerH = height - PAD.top - PAD.bottom;
  const step = data.length ? innerW / data.length : 0;
  const y = (v: number) => PAD.top + innerH - (Math.max(0, v) / yMax) * innerH;
  const cx = (i: number) => PAD.left + step * i + step / 2;
  // Thin x labels when the columns get narrow.
  const labelEvery = Math.max(1, Math.ceil(44 / Math.max(step, 1)));

  const groupW = Math.min(step * 0.62, series.length * 22);
  const gap = series.length > 1 ? 2 : 0;
  const barW = Math.max(2, (groupW - gap * (series.length - 1)) / series.length);

  const barPath = (x: number, top: number, w: number) => {
    const base = PAD.top + innerH;
    const h = base - top;
    if (h <= 0.5) return '';
    const r = Math.min(4, w / 2, h);
    return `M${x},${base} V${top + r} Q${x},${top} ${x + r},${top} H${x + w - r} Q${x + w},${top} ${x + w},${top + r} V${base} Z`;
  };

  const hovered = hover != null ? data[hover] : null;
  const tooltipLeft = hover != null ? Math.min(Math.max(cx(hover), 90), Math.max(90, width - 90)) : 0;

  return (
    <div className="rs-chart" dir="ltr">
      {series.length > 1 && (
        <div className="rs-chart__legend">
          {series.map((s) => (
            <span key={s.key} className="rs-chart__legend-item">
              <span className="rs-chart__swatch" style={{ background: s.color }} />
              {s.label}
            </span>
          ))}
        </div>
      )}
      <div ref={wrapRef} className="rs-chart__plot" style={{ height }} onMouseLeave={() => setHover(null)}>
        {width > 0 && (
          <svg width={width} height={height} role="img" aria-label={ariaLabel}>
            {ticks.map((tv) => (
              <g key={tv}>
                <line x1={PAD.left} x2={width - PAD.right} y1={y(tv)} y2={y(tv)} className="rs-chart__grid" />
                <text x={PAD.left - 8} y={y(tv)} className="rs-chart__axis" textAnchor="end" dominantBaseline="middle">
                  {formatAxis(tv)}
                </text>
              </g>
            ))}

            {hover != null && (
              <rect x={PAD.left + step * hover} y={PAD.top} width={step} height={innerH} className="rs-chart__hover-band" />
            )}

            {type === 'bar' &&
              data.map((d, i) =>
                series.map((s, si) => {
                  const x = cx(i) - groupW / 2 + si * (barW + gap);
                  return <path key={`${i}-${s.key}`} d={barPath(x, y(d.values[s.key] ?? 0), barW)} fill={s.color} />;
                }),
              )}

            {type === 'line' &&
              series.map((s) => {
                const pts = data.map((d, i) => `${cx(i)},${y(d.values[s.key] ?? 0)}`);
                if (!pts.length) return null;
                const area = `M${cx(0)},${PAD.top + innerH} L${pts.join(' L')} L${cx(data.length - 1)},${PAD.top + innerH} Z`;
                return (
                  <g key={s.key}>
                    {series.length === 1 && <path d={area} fill={s.color} opacity={0.1} />}
                    <polyline points={pts.join(' ')} fill="none" stroke={s.color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
                    {hover != null && (
                      <circle cx={cx(hover)} cy={y(data[hover].values[s.key] ?? 0)} r={4.5} fill={s.color} className="rs-chart__marker" />
                    )}
                  </g>
                );
              })}

            {data.map((d, i) =>
              i % labelEvery === 0 ? (
                <text key={d.label + i} x={cx(i)} y={height - 8} className="rs-chart__axis" textAnchor="middle">
                  {d.label}
                </text>
              ) : null,
            )}

            {data.map((_, i) => (
              <rect
                key={`hit-${i}`}
                x={PAD.left + step * i}
                y={PAD.top}
                width={step}
                height={innerH}
                fill="transparent"
                onMouseEnter={() => setHover(i)}
                onTouchStart={() => setHover(i)}
              />
            ))}
          </svg>
        )}

        {hovered && (
          <div className="rs-chart__tooltip" style={{ left: tooltipLeft }}>
            <div className="rs-chart__tooltip-title">{hovered.title}</div>
            {series.map((s) => (
              <div key={s.key} className="rs-chart__tooltip-row">
                <span className="rs-chart__swatch" style={{ background: s.color }} />
                <span className="rs-chart__tooltip-label">{s.label}</span>
                <span className="rs-chart__tooltip-value">{formatValue(hovered.values[s.key] ?? 0)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
