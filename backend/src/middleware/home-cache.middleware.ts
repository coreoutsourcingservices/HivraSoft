import type { Request, Response, NextFunction } from "express";
import { shouldForceFreshContent } from "../services/cache-management.service";

// Public GET endpoints used on the homepage are cached here.
const HOME_API_PATHS = new Set([
  "/banners/active",
  "/on-trend-picks",
  "/always-in-it",
  "/products/new-launches",
  "/products/active",
]);

const CACHE_TTL_SECONDS = 12 * 60 * 60;
const ADMIN_DASHBOARD_CACHE_TTL_SECONDS = 2 * 60;

async function redisCommand(command: (string | number)[], timeoutMs = 2000): Promise<unknown> {
  const url = process.env.UPSTASH_REDIS_REST_URL?.replace(/\/$/, "");
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token) return null;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
    signal: AbortSignal.timeout(timeoutMs),
  });

  if (!response.ok) throw new Error(`Upstash returned ${response.status}`);
  const data = (await response.json()) as { result?: unknown; error?: string };
  if (data.error) throw new Error(data.error);
  return data.result ?? null;
}

export async function cacheHomeApi(req: Request, res: Response, next: NextFunction) {
  if (req.method !== "GET" || !HOME_API_PATHS.has(req.path) || req.originalUrl.includes("?")) {
    return next();
  }

  let forceFresh = false;
  try { forceFresh = await shouldForceFreshContent(); } catch { /* continue using regular origin policy during a DB read failure */ }
  if (forceFresh) {
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0");
    res.setHeader("CDN-Cache-Control", "no-store");
    return next();
  }
  // No Redis credentials? Serve the existing API normally.
  if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) return next();

  const key = `hivrasoft:home:v1:${req.path}`;

  try {
    const cached = await redisCommand(["GET", key]);
    if (typeof cached === "string") {
      return res.type("application/json").send(cached);
    }
  } catch {
    // Redis should never prevent the backend from serving live data.
  }

  const originalJson = res.json.bind(res);
  res.json = ((body: unknown) => {
    if (res.statusCode >= 200 && res.statusCode < 300) {
      // Don't delay the API response while populating the shared cache.
      void redisCommand(["SET", key, JSON.stringify(body), "EX", CACHE_TTL_SECONDS]).catch(() => {});
    }
    return originalJson(body);
  }) as typeof res.json;

  next();
}

export async function clearHomeApiCache() {
  if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) return;
  await redisCommand(["DEL", ...Array.from(HOME_API_PATHS, (path) => `hivrasoft:home:v1:${path}`)]);
}

/** Cache authenticated dashboard responses per admin and selected date range for two minutes. */
export async function cacheAdminDashboard(req: Request, res: Response, next: NextFunction) {
  if (req.method !== "GET" || !["/dashboard", "/dashboard/analytics"].includes(req.path)) return next();
  // Local development can point dashboard reads at the live read-only database.
  // Never share cached dashboard payloads between local and production sessions.
  if (process.env.NODE_ENV !== "production") return next();

  // Redis is optional: keep the dashboard available from MongoDB without credentials.
  if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) {
    return next();
  }

  const adminId = String(req.user?._id || "");
  if (!adminId) return next();

  const query = new URLSearchParams();
  for (const [name, rawValue] of Object.entries(req.query)) {
    if (name === "refresh") continue;
    for (const value of Array.isArray(rawValue) ? rawValue : [rawValue]) {
      if (typeof value === "string") query.append(name, value);
    }
  }
  query.sort();
  const key = `hivrasoft:admin:dashboard:v2:${adminId}:${req.path}:${query.toString()}`;
  const forceRefresh = req.query.refresh === "true";
  res.setHeader("Cache-Control", "private, no-store");

  if (!forceRefresh) {
    try {
      const cached = await redisCommand(["GET", key], 750);
      if (typeof cached === "string") {
        return res.type("application/json").send(cached);
      }
    } catch {
      // An Upstash outage must not prevent the dashboard from using live database data.
    }
  }

  const originalJson = res.json.bind(res);
  res.json = ((body: unknown) => {
    if (res.statusCode >= 200 && res.statusCode < 300) {
      // Populate Redis without adding cache-write latency to the dashboard response.
      void redisCommand([
        "SET",
        key,
        JSON.stringify(body),
        "EX",
        ADMIN_DASHBOARD_CACHE_TTL_SECONDS,
      ]).catch(() => {});
    }
    return originalJson(body);
  }) as typeof res.json;

  next();
}
