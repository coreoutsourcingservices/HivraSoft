"use client";

import { useCallback, useEffect, useState } from "react";
import { LoaderCircle, RefreshCw, Save, ShieldCheck, Zap } from "lucide-react";
import { apiFetch } from "@/lib/api";

type Settings = { forceFreshContent: boolean; cacheMode: "force_fresh" | "normal"; cdnProvider: string; cdnStatus: string; lastPurgeAt: string | null; updatedAt: string | null };
type Provider = { provider: string; configured: boolean; ruleConfigured: boolean };
const initial: Settings = { forceFreshContent: false, cacheMode: "normal", cdnProvider: "", cdnStatus: "not_configured", lastPurgeAt: null, updatedAt: null };
const dateLabel = (value: string | null) => value ? new Date(value).toLocaleString() : "Never";

export default function CacheManagementPage() {
  const [settings, setSettings] = useState(initial);
  const [provider, setProvider] = useState<Provider>({ provider: "", configured: false, ruleConfigured: false });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [purging, setPurging] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const response = await apiFetch<{ settings: Settings; provider: Provider }>("/api/admin/cache-management");
      setSettings(response.settings); setProvider(response.provider);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not load cache settings."); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  async function toggle() {
    const next = !settings.forceFreshContent; setSaving(true); setError(""); setNotice("");
    try {
      const response = await apiFetch<{ settings: Settings; message: string }>("/api/admin/cache-management", { method: "PUT", body: { forceFreshContent: next } });
      setSettings(response.settings); setNotice(response.message);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Cache policy update failed."); }
    finally { setSaving(false); }
  }

  async function purge() {
    setPurging(true); setError(""); setNotice("");
    try {
      const response = await apiFetch<{ lastPurgeAt: string; message: string }>("/api/admin/cache-management/purge", { method: "POST", body: {} });
      setSettings((current) => ({ ...current, lastPurgeAt: response.lastPurgeAt })); setNotice(response.message);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "CDN cache purge failed."); }
    finally { setPurging(false); }
  }

  const card = "rounded-2xl border border-[#211A18]/10 bg-white p-5 shadow-sm";
  return <main className="mx-auto w-full max-w-5xl pb-12 text-[#211A18]">
    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A51D45]">Admin settings</p>
    <div className="mt-2 flex flex-wrap items-end justify-between gap-4"><div><h1 className="text-3xl font-semibold">CDN &amp; Cache Management</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-[#211A18]/60">Control fresh-content mode and purge the configured CDN. Cache settings persist in MongoDB.</p></div><button type="button" onClick={() => void load()} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-black/10 px-4 py-2.5 text-sm font-semibold disabled:opacity-50"><RefreshCw size={15} className={loading ? "animate-spin" : ""} />Refresh status</button></div>
    {error && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {notice && <p role="status" className="mt-5 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</p>}
    <div className="mt-7 grid gap-4 md:grid-cols-2">
      <section className={`${card} md:col-span-2`}>
        <div className="flex flex-wrap items-center justify-between gap-5"><div className="flex items-start gap-3"><span className="rounded-xl bg-[#fff0f3] p-3 text-[#b31345]"><Zap size={20} /></span><div><h2 className="font-semibold">Force Fresh Content</h2><p className="mt-1 max-w-xl text-sm leading-5 text-[#211A18]/60">Bypasses the configured Cloudflare Cache Rule and browser cache. Public homepage API responses also skip Redis and return no-store headers.</p></div></div><button type="button" role="switch" aria-checked={settings.forceFreshContent} aria-label="Force Fresh Content" disabled={loading || saving} onClick={() => void toggle()} className={`relative h-8 w-14 rounded-full transition ${settings.forceFreshContent ? "bg-[#a51d45]" : "bg-gray-300"} disabled:opacity-50`}><span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${settings.forceFreshContent ? "left-7" : "left-1"}`} /></button></div>
        <p className="mt-4 text-xs font-medium">{loading ? "Loading status…" : settings.forceFreshContent ? "ON · Force fresh content" : "OFF · Normal caching"}{saving && <LoaderCircle size={14} className="ml-2 inline animate-spin" />}</p>
      </section>
      <section className={card}><p className="text-xs font-semibold uppercase tracking-wider text-black/45">CDN Cache Status</p><p className="mt-2 text-lg font-semibold">{provider.configured ? provider.ruleConfigured ? "Cloudflare connected" : "Cloudflare purge only" : "No CDN configured"}</p><p className="mt-1 text-xs leading-5 text-black/55">{provider.ruleConfigured ? "Managed Cache Rule is available for live mode changes." : provider.configured ? "Purge works. Configure rule IDs to control edge caching." : "Origin policy still works; CDN purge and edge controls are inactive."}</p></section>
      <section className={card}><p className="text-xs font-semibold uppercase tracking-wider text-black/45">Current Cache Mode</p><p className="mt-2 text-lg font-semibold">{settings.cacheMode === "force_fresh" ? "Force fresh" : "Normal"}</p><p className="mt-1 text-xs text-black/55">Provider: {provider.provider || "Not detected"}</p></section>
      <section className={card}><p className="text-xs font-semibold uppercase tracking-wider text-black/45">Last Cache Purge Time</p><p className="mt-2 text-base font-semibold">{dateLabel(settings.lastPurgeAt)}</p><button type="button" onClick={() => void purge()} disabled={purging || loading || !provider.configured} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#a51d45] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#871738] disabled:cursor-not-allowed disabled:opacity-45">{purging ? <LoaderCircle size={15} className="animate-spin" /> : <RefreshCw size={15} />}Purge CDN Cache Now</button>{!provider.configured && <p className="mt-2 text-xs text-black/50">Configure Cloudflare server environment to enable purge.</p>}</section>
      <section className={card}><p className="text-xs font-semibold uppercase tracking-wider text-black/45">Last Configuration Update</p><p className="mt-2 text-base font-semibold">{dateLabel(settings.updatedAt)}</p><p className="mt-2 inline-flex items-center gap-1.5 text-xs text-emerald-700"><ShieldCheck size={14} />Database-backed settings</p></section>
    </div>
    <aside className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-950"><strong>Cloudflare setup:</strong> Add <code>CLOUDFLARE_API_TOKEN</code> and <code>CLOUDFLARE_ZONE_ID</code> on the backend for purge. To make the switch control edge and browser cache, also add <code>CLOUDFLARE_CACHE_RULESET_ID</code> and <code>CLOUDFLARE_CACHE_RULE_ID</code> for a Cache Rule scoped to your storefront HTML. Grant Zone Cache Purge and Cache Rules edit permissions. Toggle changes update that rule live; versioned static assets stay cacheable by origin policy.</aside>
  </main>;
}
