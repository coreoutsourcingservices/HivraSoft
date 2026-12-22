import { apiFetch } from "./api";

export type SearchMetric = { clicks: number; impressions: number; ctr: number; position: number | null };
export type SearchBreakdown = SearchMetric & { label: string };
export type SearchConsoleReport = {
  success: boolean;
  configured: boolean;
  connected: boolean;
  code?: string;
  message?: string;
  siteUrl?: string;
  range: { startDate: string; endDate: string };
  totals?: SearchMetric;
  daily?: Array<SearchMetric & { date: string }>;
  devices?: SearchBreakdown[];
  pages?: SearchBreakdown[];
  queries?: SearchBreakdown[];
  countries?: SearchBreakdown[];
  warnings?: string[];
  generatedAt?: string;
  cached?: boolean;
};

export function loadSearchConsole(params: URLSearchParams, signal: AbortSignal) {
  return apiFetch<SearchConsoleReport>(`/api/admin/google-search-console?${params}`, { signal });
}
