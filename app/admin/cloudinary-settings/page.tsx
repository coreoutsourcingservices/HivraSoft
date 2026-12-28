"use client";

import { useEffect, useState, type FormEvent } from "react";
import { apiFetch } from "@/lib/api";

type Settings = { cloudName: string; apiKey: string; secretConfigured: boolean };

export default function CloudinarySettingsPage() {
  const [settings, setSettings] = useState<Settings>({ cloudName: "", apiKey: "", secretConfigured: false });
  const [apiSecret, setApiSecret] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;
    apiFetch<{ success: boolean; settings: Settings }>("/api/admin/cloudinary-settings")
      .then((data) => { if (active) setSettings(data.settings); })
      .catch((err) => { if (active) setError(err instanceof Error ? err.message : "Unable to load Cloudinary settings."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError(""); setSuccess("");
    try {
      const result = await apiFetch<{ message: string; settings: Settings }>("/api/admin/cloudinary-settings", {
        method: "PUT",
        body: { cloudName: settings.cloudName, apiKey: settings.apiKey, ...(apiSecret ? { apiSecret } : {}) },
      });
      setSettings(result.settings); setApiSecret(""); setSuccess(result.message);
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to save Cloudinary settings."); }
    finally { setSaving(false); }
  }

  const inputClass = "mt-2 w-full rounded-xl border border-[#211A18]/15 bg-white px-4 py-3 text-sm text-[#211A18] outline-none focus:border-[#A51D45] focus:ring-2 focus:ring-[#A51D45]/10";
  return <main className="mx-auto w-full max-w-3xl pb-12 text-[#211A18]">
    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A51D45]">Admin integrations</p>
    <h1 className="mt-2 text-3xl font-semibold">Cloudinary ENV</h1>
    <p className="mt-2 text-sm leading-6 text-[#211A18]/60">Set the Cloudinary account for new uploads and storefront image delivery. Before switching accounts, copy existing images to the new account with the same public IDs. Saving applies the account without a redeploy.</p>
    <form onSubmit={save} className="mt-7 space-y-5 rounded-2xl border border-[#211A18]/10 bg-white p-6 shadow-sm">
      <label className="block text-sm font-semibold">Cloud name<input required disabled={loading || saving} autoComplete="off" value={settings.cloudName} onChange={(e) => setSettings({ ...settings, cloudName: e.target.value })} className={inputClass} /></label>
      <label className="block text-sm font-semibold">API key<input required disabled={loading || saving} autoComplete="off" value={settings.apiKey} onChange={(e) => setSettings({ ...settings, apiKey: e.target.value })} className={inputClass} /></label>
      <label className="block text-sm font-semibold">API secret<input required={!settings.secretConfigured} disabled={loading || saving} type="password" autoComplete="new-password" value={apiSecret} onChange={(e) => setApiSecret(e.target.value)} placeholder={settings.secretConfigured ? "Saved securely. Enter a new secret to replace it." : "Enter API secret"} className={inputClass} /></label>
      {settings.secretConfigured && <p className="text-xs text-emerald-700">API secret is configured. Leave it blank to keep the saved secret.</p>}
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {success && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{success}</p>}
      <button type="submit" disabled={loading || saving} className="rounded-xl bg-[#8F173A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#74122F] disabled:opacity-50">{saving ? "Verifying and saving..." : "Verify & Save Cloudinary"}</button>
    </form>
  </main>;
}
