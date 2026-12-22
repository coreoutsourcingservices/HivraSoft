"use client";

import type { SearchBreakdown, SearchMetric } from "@/lib/google-search-console";

const COLORS = ["#ba174b", "#5596df", "#35a991", "#dba348", "#9475ce"];
export const formatCount = (value: number) => new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(value);

export function SearchLineChart({ rows, metric }: { rows: Array<SearchMetric & { date: string }>; metric: "impressions" | "clicks" }) {
  const max = Math.max(1, ...rows.map(row => row[metric]));
  const points = rows.map((row, index) => `${48 + index * 588 / Math.max(1, rows.length - 1)},${218 - row[metric] / max * 176}`).join(" ");
  if (!rows.some(row => row[metric] > 0)) return <EmptyChart />;
  return <>
    <svg viewBox="0 0 660 260" className="w-full" role="img" aria-label={`${metric} trend from ${rows[0]?.date} to ${rows.at(-1)?.date}`}>
      <title>Google Search {metric} by day</title>
      {[0, 1, 2, 3, 4].map(tick => <g key={tick}><line x1="48" y1={218 - tick * 44} x2="636" y2={218 - tick * 44} stroke="#e9edf2" /><text x="40" y={222 - tick * 44} textAnchor="end" fontSize="10" fill="#767d89">{new Intl.NumberFormat("en", { notation: "compact" }).format(max * tick / 4)}</text></g>)}
      <polyline points={points} fill="none" stroke="#ba174b" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      {rows.length < 32 && rows.map((row, index) => <circle key={row.date} cx={48 + index * 588 / Math.max(1, rows.length - 1)} cy={218 - row[metric] / max * 176} r="3" fill="#ba174b"><title>{row.date}: {formatCount(row[metric])} {metric}</title></circle>)}
      <text x="48" y="246" fontSize="11" fill="#767d89">{rows[0]?.date}</text><text x="636" y="246" fontSize="11" fill="#767d89" textAnchor="end">{rows.at(-1)?.date}</text>
    </svg>
    <details className="mt-2 text-xs text-stone-600"><summary className="cursor-pointer">View daily data</summary><div className="mt-3 max-h-64 overflow-auto"><table className="w-full text-left"><caption className="sr-only">Daily Google Search performance</caption><thead><tr><th scope="col" className="py-2">Date</th><th scope="col">Clicks</th><th scope="col">Impressions</th></tr></thead><tbody>{rows.map(row => <tr key={row.date} className="border-t border-stone-100"><th scope="row" className="py-2 font-normal">{row.date}</th><td>{formatCount(row.clicks)}</td><td>{formatCount(row.impressions)}</td></tr>)}</tbody></table></div></details>
  </>;
}

function pageLabel(value: string) { try { const url = new URL(value); return url.pathname + url.search || "/"; } catch { return value; } }
export function SearchBarChart({ rows }: { rows: SearchBreakdown[] }) {
  const pages = [...rows].sort((a, b) => b.clicks - a.clicks).slice(0, 8);
  const max = Math.max(1, ...pages.map(row => row.clicks));
  if (!pages.some(row => row.clicks > 0)) return <EmptyChart />;
  return <ul className="space-y-5">{pages.map((row, index) => <li key={row.label}><div className="mb-2 flex min-w-0 items-center justify-between gap-3 text-xs"><span className="min-w-0 truncate text-stone-600" title={row.label}>{pageLabel(row.label)}</span><strong className="shrink-0 text-stone-800">{formatCount(row.clicks)}</strong></div><div className="h-3 overflow-hidden rounded-full bg-[#f4eff1]" aria-hidden="true"><div className="h-full rounded-full" style={{ width: `${row.clicks / max * 100}%`, backgroundColor: COLORS[index % COLORS.length] }} /></div></li>)}</ul>;
}

export function SearchPieChart({ rows }: { rows: SearchBreakdown[] }) {
  const total = rows.reduce((sum, row) => sum + row.impressions, 0);
  if (!total) return <EmptyChart />;
  let offset = 0;
  return <div className="flex flex-col items-center gap-5 sm:flex-row sm:justify-center lg:flex-col xl:flex-row">
    <svg viewBox="0 0 220 220" className="w-full max-w-[220px] shrink-0" role="img" aria-label="Share of Google Search impressions by device">
      <title>Impressions by device</title><circle cx="110" cy="110" r="80" fill="none" stroke="#f0edf0" strokeWidth="32" />
      {rows.map((row, index) => { const share = row.impressions / total * 100, start = offset; offset += share; return <circle key={row.label} cx="110" cy="110" r="80" fill="none" stroke={COLORS[index % COLORS.length]} strokeWidth="32" pathLength="100" strokeDasharray={`${share} ${100 - share}`} strokeDashoffset={-start} transform="rotate(-90 110 110)"><title>{row.label}: {formatCount(row.impressions)} ({share.toFixed(1)}%)</title></circle>; })}
      <text x="110" y="108" textAnchor="middle" fontSize="22" fontWeight="600" fill="#211a18">{new Intl.NumberFormat("en", { notation: "compact" }).format(total)}</text><text x="110" y="128" textAnchor="middle" fontSize="11" fill="#767d89">Impressions</text>
    </svg>
    <ul className="w-full min-w-0 max-w-xs space-y-4">{rows.map((row, index) => <li key={row.label} className="flex items-center justify-between gap-3 text-xs"><span className="flex min-w-0 items-center gap-2 capitalize text-stone-600"><span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />{row.label.toLowerCase()}</span><span className="shrink-0 font-semibold">{(row.impressions / total * 100).toFixed(1)}% <span className="font-normal text-stone-400">({formatCount(row.impressions)})</span></span></li>)}</ul>
  </div>;
}

export function EmptyChart() { return <div className="flex min-h-48 items-center justify-center rounded-xl bg-stone-50 px-5 text-center text-sm text-stone-500">No Google Search data for this date range.</div>; }
