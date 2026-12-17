import type { Request, Response } from "express";
import { cacheProviderInfo, getCachePolicy, purgeConfiguredCache, saveCachePolicy } from "../services/cache-management.service";
import { clearHomeApiCache } from "../middleware/home-cache.middleware";

export async function getCacheManagement(_req: Request, res: Response) {
  try { return res.setHeader("Cache-Control", "private, no-store").json({ success: true, settings: await getCachePolicy(), provider: cacheProviderInfo() }); }
  catch (error) { return res.status(500).json({ success: false, message: error instanceof Error ? error.message : "Unable to load cache settings." }); }
}

export async function updateCacheManagement(req: Request, res: Response) {
  if (typeof req.body?.forceFreshContent !== "boolean") return res.status(400).json({ success: false, message: "forceFreshContent must be true or false." });
  try {
    const settings = await saveCachePolicy(req.body.forceFreshContent);
    await clearHomeApiCache();
    return res.setHeader("Cache-Control", "private, no-store").json({ success: true, settings, message: settings.cdnProvider ? "Cache policy saved and Cloudflare rule updated." : "Origin cache policy saved. No CDN is configured; CDN edge control is inactive." });
  } catch (error) { return res.status(502).json({ success: false, message: error instanceof Error ? error.message : "Unable to update cache policy." }); }
}

export async function purgeCacheNow(_req: Request, res: Response) {
  try {
    const result = await purgeConfiguredCache();
    await clearHomeApiCache();
    return res.setHeader("Cache-Control", "private, no-store").json({ success: true, lastPurgeAt: result.lastPurgeAt, message: "Cloudflare cache purged and homepage API cache cleared." });
  } catch (error) { return res.status(502).json({ success: false, message: error instanceof Error ? error.message : "CDN cache purge failed." }); }
}
