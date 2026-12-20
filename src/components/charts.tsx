'use client';

/**
 * Small dependency-free SVG charts.
 * Rules they follow: one y-axis, thin marks, hairline grid, series colours in a
 * fixed order (--series-1..3, checked for colour-blind separation), text in the
 * ink colours rather than the series colour, a hover read-out on every chart,
 * and a table view of the same numbers one click away.
 */
import { ChartLine, Table2 } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { compact, num } from '@/lib/format';
import { useI18n } from './i18n';

export interface Series {
  name: string;
  values: number[];
  /** 1, 2 or 3: the slot in the fixed series palette. */
  slot?: 1 | 2 | 3;
}

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
}

function niceMax(value: number): number {
  if (value <= 4) return 4;
  const power = 10 ** Math.floor(Math.log10(value));
  const scaled = value / power;
  const step = scaled <= 1 ? 1 : scaled <= 2 ? 2 : scaled <= 4 ? 4 : scaled <= 5 ? 5 : scaled <= 8 ? 8 : 10;
  return step * power;
}

const color = (slot = 1) => `var(--series-${slot})`;
const tick = (n: number, max: number) => (max >= 10_000 ? compact(n) : num(n));

/* ------------------------------------------------------------------ frame */

export function ChartCard({
  title,
  note,
  labels,
  series,
  format = num,
  children,
  className,
}: {
  title: string;
  note?: string;
  labels: string[];
  series: Series[];
  format?: (n: number) => string;
  children: ReactNode;
  className?: string;
}) {
  const { d } = useI18n();
  const [table, setTable] = useState(false);
  return (
    <section className={cn('rounded-2xl border border-line bg-surface', className)}>
      <header className="flex flex-wrap items-start justify-between gap-3 px-5 pt-4">
        <div>
          <h2 className="text-[17px]">{title}</h2>
          {note && <p className="text-sm text-muted">{note}</p>}
        </div>
        <div className="flex items-center gap-4">
          {series.length > 1 && (
            <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
              {series.map((s) => (
                <li key={s.name} className="flex items-center gap-1.5">
                  <span aria-hidden className="h-[3px] w-4 rounded-full" style={{ background: color(s.slot) }} />
                  {s.name}
                </li>
              ))}
            </ul>
          )}
          <button
            type="button"
            onClick={() => setTable(!table)}
            aria-label={table ? d.dash.chartView : d.dash.tableView}
            title={table ? d.dash.chartView : d.dash.tableView}
            className="grid size-8 place-items-center rounded-lg text-muted hover:bg-brand-soft hover:text-brand-strong"
          >
            {table ? <ChartLine className="size-4" /> : <Table2 className="size-4" />}
          </button>
        </div>
      </header>
      <div className="px-5 pt-3 pb-5">
        {table ? (
          <div className="max-h-64 overflow-auto rounded-xl border border-line">
            <table className="tnum w-full text-sm">
              <thead className="sticky top-0 bg-surface-2 text-left text-muted">
                <tr>
                  <th className="px-3 py-2 font-medium" />
                  {series.map((s) => (
                    <th key={s.name} className="px-3 py-2 text-right font-medium">
                      {s.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {labels.map((label, i) => (
                  <tr key={label + i}>
                    <td className="px-3 py-1.5">{label}</td>
                    {series.map((s) => (
                      <td key={s.name} className="px-3 py-1.5 text-right font-medium">
                        {format(s.values[i] ?? 0)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          children
        )}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------- line chart */

const M = { top: 10, right: 12, bottom: 26, left: 40 };

export function TrendChart({
  labels,
  series,
  height = 220,
  format = num,
}: {
  labels: string[];
  series: Series[];
  height?: number;
  format?: (n: number) => string;
}) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const n = labels.length;
  const max = niceMax(Math.max(1, ...series.flatMap((s) => s.values)));
  const innerW = Math.max(0, width - M.left - M.right);
  const innerH = height - M.top - M.bottom;
  const x = (i: number) => M.left + (n <= 1 ? innerW / 2 : (i / (n - 1)) * innerW);
  const y = (v: number) => M.top + innerH - (v / max) * innerH;
  const every = Math.max(1, Math.ceil(n / Math.max(2, Math.floor(innerW / 64))));

  const onMove = (clientX: number, rect: DOMRect) => {
    if (n < 1 || innerW <= 0) return;
    const ratio = (clientX - rect.left - M.left) / innerW;
    setHover(Math.max(0, Math.min(n - 1, Math.round(ratio * (n - 1)))));
  };

  return (
    <div ref={ref} className="relative" style={{ height }}>
      {width > 0 && (
        <svg
          width={width}
          height={height}
          role="img"
          aria-label={series.map((s) => s.name).join(', ')}
          onPointerMove={(e) => onMove(e.clientX, e.currentTarget.getBoundingClientRect())}
          onPointerLeave={() => setHover(null)}
          className="touch-pan-y"
        >
          {[0, 0.25, 0.5, 0.75, 1].map((t) => (
            <g key={t}>
              <line x1={M.left} x2={width - M.right} y1={y(max * t)} y2={y(max * t)} stroke="var(--grid)" strokeWidth={1} />
              <text x={M.left - 8} y={y(max * t) + 4} textAnchor="end" fontSize={12} fill="var(--muted)" className="tnum">
                {tick(max * t, max)}
              </text>
            </g>
          ))}
          {labels.map((label, i) =>
            i % every === 0 ? (
              <text key={label + i} x={x(i)} y={height - 6} textAnchor="middle" fontSize={12} fill="var(--muted)">
                {label}
              </text>
            ) : null,
          )}
          {series.map((s) => {
            const points = s.values.map((v, i) => `${x(i)},${y(v)}`).join(' L');
            return (
              <g key={s.name}>
                {series.length === 1 && n > 1 && (
                  <path d={`M${x(0)},${y(0)} L${points} L${x(n - 1)},${y(0)} Z`} fill={color(s.slot)} opacity={0.1} />
                )}
                <path d={`M${points}`} fill="none" stroke={color(s.slot)} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
                {n > 0 && hover === null && (
                  <circle cx={x(n - 1)} cy={y(s.values[n - 1])} r={4} fill={color(s.slot)} stroke="var(--surface)" strokeWidth={2} />
                )}
              </g>
            );
          })}
          {hover !== null && (
            <g>
              <line x1={x(hover)} x2={x(hover)} y1={M.top} y2={M.top + innerH} stroke="var(--line-strong)" strokeWidth={1} />
              {series.map((s) => (
                <circle key={s.name} cx={x(hover)} cy={y(s.values[hover])} r={4.5} fill={color(s.slot)} stroke="var(--surface)" strokeWidth={2} />
              ))}
            </g>
          )}
        </svg>
      )}
      {hover !== null && width > 0 && (
        <div
          className="pointer-events-none absolute top-1 z-10 min-w-32 rounded-xl border border-line bg-surface px-3 py-2 text-sm shadow-pop"
          style={x(hover) > width / 2 ? { right: width - x(hover) + 12 } : { left: x(hover) + 12 }}
        >
          <p className="font-semibold">{labels[hover]}</p>
          {series.map((s) => (
            <p key={s.name} className="mt-0.5 flex items-center justify-between gap-4 text-muted">
              <span className="flex items-center gap-1.5">
                <span aria-hidden className="size-2 rounded-full" style={{ background: color(s.slot) }} />
                {s.name}
              </span>
              <span className="tnum font-semibold text-ink">{format(s.values[hover])}</span>
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

/* ----------------------------------------------------------- column chart */

export function ColumnChart({
  labels,
  values,
  name,
  height = 220,
  format = num,
}: {
  labels: string[];
  values: number[];
  name: string;
  height?: number;
  format?: (n: number) => string;
}) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const n = labels.length;
  const max = niceMax(Math.max(1, ...values));
  const innerW = Math.max(0, width - M.left - M.right);
  const innerH = height - M.top - M.bottom;
  const band = n ? innerW / n : 0;
  const bar = Math.min(24, Math.max(4, band * 0.55));
  const y = (v: number) => M.top + innerH - (v / max) * innerH;

  return (
    <div ref={ref} className="relative" style={{ height }}>
      {width > 0 && (
        <svg width={width} height={height} role="img" aria-label={name} onPointerLeave={() => setHover(null)}>
          {[0, 0.25, 0.5, 0.75, 1].map((t) => (
            <g key={t}>
              <line x1={M.left} x2={width - M.right} y1={y(max * t)} y2={y(max * t)} stroke="var(--grid)" strokeWidth={1} />
              <text x={M.left - 8} y={y(max * t) + 4} textAnchor="end" fontSize={12} fill="var(--muted)" className="tnum">
                {tick(max * t, max)}
              </text>
            </g>
          ))}
          {values.map((v, i) => {
            const cx = M.left + band * i + band / 2;
            const top = y(v);
            const h = M.top + innerH - top;
            const r = Math.min(4, h);
            return (
              <g key={labels[i] + i} onPointerEnter={() => setHover(i)} onPointerDown={() => setHover(i)}>
                <rect x={M.left + band * i} y={M.top} width={band} height={innerH} fill="transparent" />
                {h > 0 && (
                  <path
                    d={`M${cx - bar / 2},${M.top + innerH} V${top + r} Q${cx - bar / 2},${top} ${cx - bar / 2 + r},${top} H${cx + bar / 2 - r} Q${cx + bar / 2},${top} ${cx + bar / 2},${top + r} V${M.top + innerH} Z`}
                    fill="var(--series-1)"
                    opacity={hover === null || hover === i ? 1 : 0.45}
                  />
                )}
                <text x={cx} y={height - 6} textAnchor="middle" fontSize={12} fill="var(--muted)">
                  {labels[i]}
                </text>
              </g>
            );
          })}
        </svg>
      )}
      {hover !== null && width > 0 && (
        <div
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-xl border border-line bg-surface px-3 py-2 text-sm whitespace-nowrap shadow-pop"
          style={{ left: Math.min(width - 70, Math.max(70, M.left + band * hover + band / 2)), top: Math.max(44, y(values[hover]) - 8) }}
        >
          <p className="text-muted">{labels[hover]}</p>
          <p className="tnum font-semibold">{format(values[hover])}</p>
        </div>
      )}
    </div>
  );
}

/* --------------------------------------------------------------- bar list */

export function BarList({
  items,
  format = num,
}: {
  items: { label: string; value: number; hint?: string }[];
  format?: (n: number) => string;
}) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item.label} title={`${item.label}: ${format(item.value)}`}>
          <div className="flex items-baseline justify-between gap-3 text-[15px]">
            <span className="min-w-0 truncate">{item.label}</span>
            <span className="tnum shrink-0 font-semibold">{format(item.value)}</span>
          </div>
          <div className="mt-1.5 h-2 rounded-full bg-[var(--grid)]">
            <div
              className="h-2 rounded-full bg-[var(--series-1)] transition-[width] duration-500"
              style={{ width: `${Math.max(item.value > 0 ? 2 : 0, (item.value / max) * 100)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
