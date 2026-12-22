import { JWT, OAuth2Client } from "google-auth-library";
import { readFileSync } from "node:fs";
import path from "node:path";

const SCOPE = "https://www.googleapis.com/auth/webmasters.readonly";
const API = "https://www.googleapis.com/webmasters/v3";
const CACHE_MS = 15 * 60 * 1000;

export class SearchConsoleError extends Error {
  constructor(public code: string, message: string, public status = 503) { super(message); }
}

export type SearchRange = { startDate: string; endDate: string };
type GoogleRow = { keys?: string[]; clicks?: number; impressions?: number; ctr?: number; position?: number };
type CredentialConfig = { mode: "service-account" | "oauth"; email?: string; privateKey?: string; clientId?: string; clientSecret?: string; refreshToken?: string };
type Env = Record<string, string | undefined>;

export function readSearchConsoleConfig(env: Env = process.env): CredentialConfig | null {
  let json = env.GSC_SERVICE_ACCOUNT_JSON || env.GOOGLE_SERVICE_ACCOUNT_JSON;
  if (!json && env.GOOGLE_APPLICATION_CREDENTIALS) {
    try { json = readFileSync(path.resolve(__dirname, "../..", env.GOOGLE_APPLICATION_CREDENTIALS), "utf8"); }
    catch { throw new SearchConsoleError("invalid_config", "Cannot read the Google service-account file. Check the backend credentials path."); }
  }
  if (json) {
    try {
      const data = JSON.parse(json.trim().startsWith("{") ? json : Buffer.from(json, "base64").toString("utf8"));
      if (!data.client_email || !data.private_key || (data.type && data.type !== "service_account")) throw new Error();
      return { mode: "service-account", email: String(data.client_email), privateKey: String(data.private_key).replace(/\\n/g, "\n") };
    } catch { throw new SearchConsoleError("invalid_config", "Google service-account JSON is invalid. Check the backend configuration."); }
  }
  const email = env.GSC_CLIENT_EMAIL || env.GOOGLE_CLIENT_EMAIL;
  const privateKey = env.GSC_PRIVATE_KEY || env.GOOGLE_PRIVATE_KEY;
  if (email && privateKey) return { mode: "service-account", email, privateKey: privateKey.replace(/\\n/g, "\n") };
  const clientId = env.GSC_OAUTH_CLIENT_ID || env.GSC_CLIENT_ID || env.GOOGLE_CLIENT_ID;
  const clientSecret = env.GSC_OAUTH_CLIENT_SECRET || env.GSC_CLIENT_SECRET || env.GOOGLE_CLIENT_SECRET;
  const refreshToken = env.GSC_OAUTH_REFRESH_TOKEN || env.GSC_REFRESH_TOKEN || env.GOOGLE_REFRESH_TOKEN;
  if (clientId && clientSecret && refreshToken) return { mode: "oauth", clientId, clientSecret, refreshToken };
  return null;
}

function dateString(date: Date) { return date.toISOString().slice(0, 10); }
export function searchConsoleRange(input: Record<string, unknown>, now = new Date()): SearchRange {
  const day = new Date(new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles", year: "numeric", month: "2-digit", day: "2-digit" }).format(now) + "T00:00:00Z");
  day.setUTCDate(day.getUTCDate() - 3);
  const days = Number(input.days || 28);
  if (!input.startDate && !input.endDate) {
    if (![7, 28, 90].includes(days)) throw new SearchConsoleError("invalid_range", "Choose 7, 28 or 90 days.", 400);
    const start = new Date(day); start.setUTCDate(start.getUTCDate() - days + 1);
    return { startDate: dateString(start), endDate: dateString(day) };
  }
  const startDate = String(input.startDate || ""), endDate = String(input.endDate || "");
  const valid = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)) && dateString(new Date(value)) === value;
  if (!valid(startDate) || !valid(endDate) || startDate > endDate || endDate > dateString(now) || (Date.parse(endDate) - Date.parse(startDate)) / 86400000 > 365) {
    throw new SearchConsoleError("invalid_range", "Choose a valid date range of up to 366 days, ending today or earlier.", 400);
  }
  return { startDate, endDate };
}

const number = (value: unknown) => typeof value === "number" && Number.isFinite(value) ? Math.max(0, value) : 0;
function metrics(row?: GoogleRow) {
  return { clicks: number(row?.clicks), impressions: number(row?.impressions), ctr: number(row?.ctr), position: row?.position == null ? null : number(row.position) };
}
export function buildSearchConsoleData(range: SearchRange, rows: Record<string, GoogleRow[]>) {
  const dates = new Map((rows.date || []).map(row => [row.keys?.[0], row]));
  const daily = [];
  for (const date = new Date(range.startDate); dateString(date) <= range.endDate; date.setUTCDate(date.getUTCDate() + 1)) {
    const key = dateString(date);
    daily.push({ date: key, ...metrics(dates.get(key)) });
  }
  const dimension = (name: string) => (rows[name] || []).map(row => ({ label: row.keys?.[0] || "Unknown", ...metrics(row) }));
  return { totals: metrics(rows.total?.[0]), daily, devices: dimension("device"), pages: dimension("page"), queries: dimension("query"), countries: dimension("country") };
}

type TokenClient = { getAccessToken(): Promise<{ token?: string | null }> };
let tokenClient: Promise<TokenClient> | undefined;
let tokenConfig = "";
async function accessToken(config: CredentialConfig): Promise<string> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const identity = JSON.stringify(config);
    if (!tokenClient || identity !== tokenConfig) {
      tokenConfig = identity;
      tokenClient = (async () => {
        if (config.mode === "oauth") {
          const client = new OAuth2Client(config.clientId, config.clientSecret);
          client.setCredentials({ refresh_token: config.refreshToken });
          return client;
        }
        return new JWT({ email: config.email, key: config.privateKey, scopes: [SCOPE] });
      })();
    }
    const result = await Promise.race([
      tokenClient.then(client => client.getAccessToken()),
      new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error("timeout")), 20000); }),
    ]);
    if (!result.token) throw new Error();
    return result.token;
  } catch {
    tokenClient = undefined;
    // Google client errors can contain request assertions; never expose them.
    throw new SearchConsoleError("authentication_failed", "Google authentication failed. Check server credentials; OAuth requires a refresh token and Search Console read permission.");
  } finally { if (timer) clearTimeout(timer); }
}

async function googleJson(token: string, endpoint: string, body?: object) {
  let response: Response;
  try {
    response = await fetch(API + endpoint, { method: body ? "POST" : "GET", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, ...(body ? { body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(15000) });
  } catch { throw new SearchConsoleError("upstream_unavailable", "Google Search Console is temporarily unavailable. Try again shortly."); }
  const json = await response.json().catch(() => ({})) as any;
  if (!response.ok) {
    const disabled = json.error?.errors?.some((error: any) => error.reason === "accessNotConfigured") || json.error?.details?.some((detail: any) => detail.reason === "SERVICE_DISABLED");
    if (disabled) throw new SearchConsoleError("api_disabled", "Enable the Google Search Console API in the credentials' Google Cloud project.");
    if ([401, 403].includes(response.status)) throw new SearchConsoleError("permission_denied", "Google denied access. Grant this account access to the HivraSoft Search Console property and verify the read-only scope.");
    if (response.status === 429) throw new SearchConsoleError("quota_exceeded", "Google's request limit was reached. Please try again later.");
    throw new SearchConsoleError("upstream_error", "Google could not return this report. Check the selected property and dates.");
  }
  return json;
}

type Report = Awaited<ReturnType<typeof requestReport>>;
const reports = new Map<string, { expires: number; report: Report }>();
const inFlight = new Map<string, Promise<Report>>();

async function requestReport(config: CredentialConfig, range: SearchRange) {
  const token = await accessToken(config);
  const sites = await googleJson(token, "/sites");
  const entries: Array<{ siteUrl: string; permissionLevel?: string }> = sites.siteEntry || [];
  const preferred = process.env.GSC_SITE_URL || process.env.GOOGLE_SEARCH_CONSOLE_SITE_URL;
  const allowed = ["sc-domain:hivrasoft.com", "https://hivrasoft.com/", "https://www.hivrasoft.com/"];
  const siteUrl = preferred || allowed.find(site => entries.some(entry => entry.siteUrl === site));
  if (!siteUrl || !entries.some(entry => entry.siteUrl === siteUrl && entry.permissionLevel !== "siteUnverifiedUser")) {
    throw new SearchConsoleError("property_unavailable", "The HivraSoft property is not available to this Google account. Check property access and GSC_SITE_URL.");
  }
  const dimensions = ["total", "date", "device", "page", "query"];
  const results = await Promise.allSettled(dimensions.map(async dimension => {
    const data = await googleJson(token, `/sites/${encodeURIComponent(siteUrl)}/searchAnalytics/query`, { ...range, type: "web", dataState: "final", dimensions: dimension === "total" ? [] : [dimension], rowLimit: dimension === "date" ? 1000 : dimension === "total" ? 1 : dimension === "device" ? 10 : 50 });
    return data.rows || [];
  }));
  const rows: Record<string, GoogleRow[]> = {};
  const warnings: string[] = [];
  results.forEach((result, index) => {
    if (result.status === "fulfilled") rows[dimensions[index]] = result.value;
    else if (index < 2) throw result.reason;
    else warnings.push(`${dimensions[index]} breakdown is temporarily unavailable.`);
  });
  return { connected: true as const, configured: true, siteUrl, range, source: "Google Search Console", dataState: "final", generatedAt: new Date().toISOString(), warnings, ...buildSearchConsoleData(range, rows) };
}

export async function getSearchConsoleReport(input: Record<string, unknown>) {
  const range = searchConsoleRange(input);
  const config = readSearchConsoleConfig();
  if (!config) return { configured: false, connected: false as const, range, code: "not_configured", message: "Google Search Console is not connected. Add backend service-account credentials or OAuth client credentials with a refresh token, then restart the backend." };
  const key = `${process.env.GSC_SITE_URL || process.env.GOOGLE_SEARCH_CONSOLE_SITE_URL || "auto"}:${range.startDate}:${range.endDate}`;
  const cached = reports.get(key);
  if (input.refresh !== "1" && cached && cached.expires > Date.now()) return { ...cached.report, cached: true };
  const pending = inFlight.get(key);
  if (pending) return pending;
  const request = requestReport(config, range).then(report => {
    if (reports.size >= 12) reports.delete(reports.keys().next().value!);
    reports.set(key, { expires: Date.now() + CACHE_MS, report });
    return report;
  }).finally(() => { inFlight.delete(key); });
  inFlight.set(key, request);
  return request;
}
