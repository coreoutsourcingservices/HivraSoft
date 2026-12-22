"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AlertCircle, ArrowUpRight, ChartNoAxesColumnIncreasing, Eye, MousePointerClick, RefreshCw, Target } from "lucide-react";
import { ApiError } from "@/lib/api";
import { loadSearchConsole, type SearchConsoleReport } from "@/lib/google-search-console";
import { formatCount, SearchBarChart, SearchLineChart, SearchPieChart } from "./SearchConsoleCharts";

export default function SearchConsolePanel() {
  const [selection, setSelection] = useState("28");
  const [custom, setCustom] = useState({ startDate: "", endDate: "" });
  const [draft, setDraft] = useState({ startDate: "", endDate: "" });
  const [refresh, setRefresh] = useState(0);
  const [data, setData] = useState<SearchConsoleReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [metric, setMetric] = useState<"impressions" | "clicks">("impressions");
  const lastRefresh = useRef(0);
  const rangeKey = selection === "custom" ? `${custom.startDate}:${custom.endDate}` : selection;

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError(""); setData(null);
    const params = selection === "custom" ? new URLSearchParams(custom) : new URLSearchParams({ days: selection });
    if (refresh !== lastRefresh.current) params.set("refresh", "1");
    lastRefresh.current = refresh;
    loadSearchConsole(params, controller.signal).then(report => {
      if (controller.signal.aborted) return;
      setData(report);
      setDraft(report.range);
    }).catch(cause => {
      if (controller.signal.aborted) return;
      setError(cause instanceof ApiError ? cause.status === 401 ? "Your admin session expired. Sign in again to view Search Console." : cause.message : "Could not load Search Console. Check that the backend is running and try again.");
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  // rangeKey contains only the applied dates, not the date-input drafts.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rangeKey, refresh]);

  const connected = Boolean(data?.connected && data.totals);
  return <div className="min-w-0 space-y-6">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#ad1745]">Search performance</p><h1 className="mt-2 text-2xl font-semibold text-[#211a18] sm:text-3xl">Google Search Console</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-stone-500">See how HivraSoft appears in Google Search. Impressions are search views, not website page views.</p></div>
      <a href="https://search.google.com/search-console" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-stone-200 bg-white px-4 text-xs font-semibold text-stone-600">Open Google Console <ArrowUpRight size={15} /></a>
    </div>

    <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-4" aria-label="Report date filters">
      <div className="flex flex-wrap gap-2">{["7", "28", "90"].map(days => <button type="button" key={days} aria-pressed={selection === days} onClick={() => setSelection(days)} className={`min-h-11 rounded-lg px-4 text-xs font-semibold transition ${selection === days ? "bg-[#ad1745] text-white" : "bg-stone-50 text-stone-600 hover:bg-stone-100"}`}>Last {days} days</button>)}</div>
      <button type="button" disabled={loading} onClick={() => setRefresh(value => value + 1)} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-stone-200 px-4 text-xs font-semibold text-stone-600 disabled:opacity-50"><RefreshCw size={14} className={loading ? "animate-spin" : ""} />Refresh</button>
      <form className="flex w-full flex-wrap items-end gap-3 border-t border-stone-100 pt-4" onSubmit={event => { event.preventDefault(); if (!draft.startDate || !draft.endDate || draft.startDate > draft.endDate) { setError("Choose a valid start and end date."); return; } setCustom(draft); setSelection("custom"); }}>
        <label className="min-w-0 flex-1 text-xs text-stone-500 sm:flex-none">From<input type="date" required aria-label="From date" value={draft.startDate} onChange={event => setDraft(value => ({ ...value, startDate: event.target.value }))} className="mt-1 block min-h-11 w-full min-w-0 rounded-lg border border-stone-200 bg-white px-3 text-sm text-stone-700" /></label>
        <label className="min-w-0 flex-1 text-xs text-stone-500 sm:flex-none">To<input type="date" required aria-label="To date" value={draft.endDate} min={draft.startDate || undefined} onChange={event => setDraft(value => ({ ...value, endDate: event.target.value }))} className="mt-1 block min-h-11 w-full min-w-0 rounded-lg border border-stone-200 bg-white px-3 text-sm text-stone-700" /></label>
        <button type="submit" className="min-h-11 rounded-lg bg-stone-800 px-4 text-xs font-semibold text-white">Apply dates</button>
      </form>
    </section>

    {error && <div role="alert" className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-800"><AlertCircle size={19} className="mt-1 shrink-0" /><div>{error}<button type="button" onClick={() => setRefresh(value => value + 1)} className="ml-3 font-semibold underline">Try again</button></div></div>}
    {loading && <div role="status" className="rounded-2xl border border-stone-200 bg-white p-8 text-sm text-stone-500">Loading Google Search performance…</div>}
    {!loading && !error && !connected && <ConnectionSetup message={data?.message} />}

    {connected && data && <>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500"><span className="break-all">{data.siteUrl} · {data.range.startDate} to {data.range.endDate}</span><span className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-emerald-500" />Connected to Google{data.cached ? " · Cached report" : ""}</span></div>
      <div className="grid grid-cols-1 gap-4 min-[400px]:grid-cols-2 xl:grid-cols-4">
        <Metric title="Total impressions" value={formatCount(data.totals!.impressions)} icon={<Eye size={20} />} detail="Times shown in Google Search" />
        <Metric title="Total clicks" value={formatCount(data.totals!.clicks)} icon={<MousePointerClick size={20} />} detail="Visits from Google Search results" />
        <Metric title="Average CTR" value={`${(data.totals!.ctr * 100).toFixed(2)}%`} icon={<ChartNoAxesColumnIncreasing size={20} />} detail="Clicks divided by impressions" />
        <Metric title="Average position" value={data.totals!.position == null ? "—" : data.totals!.position.toFixed(1)} icon={<Target size={20} />} detail="Average ranking in search results" />
      </div>
      {data.warnings?.length ? <div role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">{data.warnings.join(" ")}</div> : null}
      <div className="grid min-w-0 gap-5 xl:grid-cols-[1.55fr_1fr]">
        <Chart title="Search performance trend" subtitle="Daily finalized results"><div className="mb-5 flex gap-2">{(["impressions", "clicks"] as const).map(value => <button type="button" key={value} onClick={() => setMetric(value)} aria-pressed={metric === value} className={`min-h-11 rounded-lg px-3 text-xs font-semibold capitalize ${metric === value ? "bg-pink-50 text-[#ad1745]" : "text-stone-500"}`}>{value}</button>)}</div><SearchLineChart rows={data.daily || []} metric={metric} /></Chart>
        <Chart title="Impressions by device" subtitle="Mobile, desktop and tablet"><SearchPieChart rows={data.devices || []} /></Chart>
      </div>
      <div className="grid min-w-0 gap-5 xl:grid-cols-2">
        <Chart title="Top pages by clicks" subtitle="Best-performing returned URLs"><SearchBarChart rows={data.pages || []} /></Chart>
        <Chart title="Top search queries" subtitle="Queries people used to find HivraSoft"><div className="overflow-x-auto"><table className="w-full min-w-[340px] text-left text-xs"><caption className="sr-only">Google Search query performance</caption><thead className="text-stone-500"><tr><th scope="col" className="pb-3 font-medium">Query</th><th scope="col" className="pb-3 text-right font-medium">Clicks</th><th scope="col" className="pb-3 text-right font-medium">Impressions</th></tr></thead><tbody>{(data.queries || []).slice(0, 10).map(row => <tr key={row.label} className="border-t border-stone-100"><th scope="row" className="max-w-[180px] break-words py-3 pr-3 font-normal text-stone-700">{row.label}</th><td className="text-right font-semibold">{formatCount(row.clicks)}</td><td className="text-right text-stone-500">{formatCount(row.impressions)}</td></tr>)}</tbody></table>{!data.queries?.length && <p className="py-8 text-center text-sm text-stone-500">No query data for this range.</p>}</div></Chart>
      </div>
      <p className="text-xs leading-6 text-stone-500">Google data may be delayed; recent days and anonymized queries can be omitted. This report uses finalized web-search data and refreshes from the server cache every 15 minutes.{data.generatedAt ? ` Last retrieved: ${new Date(data.generatedAt).toLocaleString("en-IN")}.` : ""}</p>
    </>}
  </div>;
}

function Metric({ title, value, detail, icon }: { title: string; value: string; detail: string; icon: ReactNode }) {
  return <section className="min-w-0 rounded-2xl border border-pink-100 bg-white p-5"><div className="flex items-center gap-3"><span className="rounded-xl bg-pink-50 p-3 text-[#ad1745]">{icon}</span><h2 className="text-xs font-semibold text-stone-500">{title}</h2></div><p className="mt-4 break-words text-3xl font-semibold text-[#211a18]">{value}</p><p className="mt-2 text-xs leading-5 text-stone-400">{detail}</p></section>;
}
function Chart({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return <section className="min-w-0 rounded-2xl border border-stone-200 bg-white p-4 sm:p-6"><h2 className="text-sm font-semibold text-stone-800">{title}</h2><p className="mb-6 mt-1 text-xs text-stone-400">{subtitle}</p>{children}</section>;
}
function ConnectionSetup({ message }: { message?: string }) {
  return <section className="rounded-2xl border border-amber-200 bg-amber-50/60 p-5 sm:p-8"><h2 className="text-lg font-semibold text-stone-800">Connect Google Search Console</h2><p className="mt-3 max-w-3xl text-sm leading-7 text-stone-600">{message || "Connect your Google account to show real search data. No sample numbers are displayed."}</p><ol className="mt-5 list-decimal space-y-3 pl-5 text-sm leading-7 text-stone-600"><li>Enable the Google Search Console API in Google Cloud.</li><li>Give the service account access to the HivraSoft Search Console property, or authorize OAuth with read-only Search Console access.</li><li>Add the credentials and property URL to the backend environment, then restart the backend.</li></ol><p className="mt-5 text-xs leading-6 text-stone-500">An API key or OAuth client secret alone cannot read private Search Console reports. Keep private keys and refresh tokens on the backend.</p></section>;
}
