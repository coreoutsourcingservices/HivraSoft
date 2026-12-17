import mongoose from "mongoose";

export type CachePolicy = {
  forceFreshContent: boolean;
  cacheMode: "force_fresh" | "normal";
  cdnProvider: string;
  lastPurgeAt: Date | null;
  updatedAt: Date | null;
  cdnStatus: string;
};

const COLLECTION = "adminintegrations";
const DOC_ID = "cdn-cache";
const cloudflare = () => ({
  token: process.env.CLOUDFLARE_API_TOKEN || "",
  zoneId: process.env.CLOUDFLARE_ZONE_ID || "",
  rulesetId: process.env.CLOUDFLARE_CACHE_RULESET_ID || "",
  ruleId: process.env.CLOUDFLARE_CACHE_RULE_ID || "",
});
const collection = () => {
  const db = mongoose.connection.db;
  if (!db) throw new Error("Database is not connected.");
  return db.collection(COLLECTION);
};

export function cacheProviderInfo() {
  const cf = cloudflare();
  const configured = Boolean(cf.token && cf.zoneId);
  const ruleConfigured = Boolean(configured && cf.rulesetId && cf.ruleId);
  return { provider: configured ? "cloudflare" : "", configured, ruleConfigured };
}

export async function getCachePolicy(): Promise<CachePolicy> {
  const info = cacheProviderInfo();
  const doc = await collection().findOne({ _id: DOC_ID as any });
  const forceFreshContent = doc?.forceFreshContent === true;
  return {
    forceFreshContent,
    cacheMode: forceFreshContent ? "force_fresh" : "normal",
    cdnProvider: info.provider,
    lastPurgeAt: doc?.lastPurgeAt ? new Date(doc.lastPurgeAt) : null,
    updatedAt: doc?.updatedAt ? new Date(doc.updatedAt) : null,
    cdnStatus: !info.configured ? "not_configured" : info.ruleConfigured ? "connected" : "purge_only",
  };
}

async function cloudflareRequest(path: string, init?: RequestInit) {
  const cf = cloudflare();
  if (!cf.token || !cf.zoneId) throw new Error("Cloudflare is not configured. Set CLOUDFLARE_API_TOKEN and CLOUDFLARE_ZONE_ID on the backend.");
  const response = await fetch(`https://api.cloudflare.com/client/v4${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${cf.token}`, "Content-Type": "application/json", ...(init?.headers || {}) },
    signal: AbortSignal.timeout(10000),
  });
  const result = await response.json() as { success?: boolean; errors?: Array<{ message?: string }>; result?: any };
  if (!response.ok || !result.success) throw new Error(result.errors?.map((item) => item.message).filter(Boolean).join("; ") || `Cloudflare API returned ${response.status}.`);
  return result.result;
}

async function readCloudflareRule() {
  const cf = cloudflare();
  if (!cf.rulesetId || !cf.ruleId) throw new Error("Cloudflare cache rule is not set up. Configure CLOUDFLARE_CACHE_RULESET_ID and CLOUDFLARE_CACHE_RULE_ID to control edge/browser caching.");
  const rule = await cloudflareRequest(`/zones/${cf.zoneId}/rulesets/${cf.rulesetId}/rules/${cf.ruleId}`);
  if (!rule || rule.action !== "set_cache_settings") throw new Error("Configured Cloudflare rule is not a Cache Rule (set_cache_settings); no changes were made.");
  return rule;
}

async function updateCloudflareRule(rule: any, forceFreshContent: boolean, normalActionParameters: Record<string, unknown>) {
  const cf = cloudflare();
  const actionParameters = forceFreshContent
    ? { ...normalActionParameters, cache: false, browser_ttl: { mode: "bypass" } }
    : { ...normalActionParameters };
  await cloudflareRequest(`/zones/${cf.zoneId}/rulesets/${cf.rulesetId}/rules/${cf.ruleId}`, {
    method: "PATCH",
    body: JSON.stringify({ action: rule.action, expression: rule.expression, description: rule.description, enabled: rule.enabled, action_parameters: actionParameters }),
  });
}

export async function saveCachePolicy(forceFreshContent: boolean) {
  const info = cacheProviderInfo();
  if (info.configured && !info.ruleConfigured) throw new Error("Cloudflare is configured for purge, but no managed Cache Rule IDs are configured. Add CLOUDFLARE_CACHE_RULESET_ID and CLOUDFLARE_CACHE_RULE_ID before changing cache mode.");
  const current = await collection().findOne({ _id: DOC_ID as any });
  let normalActionParameters = (current?.normalActionParameters || {}) as Record<string, unknown>;
  if (info.ruleConfigured) {
    const rule = await readCloudflareRule();
    if (forceFreshContent && !current?.normalActionParameters) normalActionParameters = { ...(rule.action_parameters || {}) };
    if (!forceFreshContent && !current?.normalActionParameters) normalActionParameters = { ...(rule.action_parameters || {}), cache: true };
    await updateCloudflareRule(rule, forceFreshContent, normalActionParameters);
  }
  await collection().updateOne({ _id: DOC_ID as any }, { $set: { forceFreshContent, cacheMode: forceFreshContent ? "force_fresh" : "normal", cdnProvider: info.provider, ...(info.configured ? { cdnStatus: "connected" } : { cdnStatus: "not_configured" }), ...(info.ruleConfigured ? { normalActionParameters } : {}), updatedAt: new Date() } }, { upsert: true });
  return getCachePolicy();
}

export async function purgeConfiguredCache() {
  const result = await cloudflareRequest(`/zones/${cloudflare().zoneId}/purge_cache`, { method: "POST", body: JSON.stringify({ purge_everything: true }) });
  const lastPurgeAt = new Date();
  await collection().updateOne({ _id: DOC_ID as any }, { $set: { lastPurgeAt, updatedAt: lastPurgeAt } }, { upsert: true });
  return { lastPurgeAt, id: result?.id };
}

export async function shouldForceFreshContent() {
  const doc = await collection().findOne({ _id: DOC_ID as any }, { projection: { forceFreshContent: 1 } });
  return doc?.forceFreshContent === true;
}
