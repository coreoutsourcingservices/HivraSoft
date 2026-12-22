import type { Request, Response } from "express";
import { getSearchConsoleReport, SearchConsoleError } from "../services/search-console.service";

export async function searchConsoleReport(req: Request, res: Response) {
  res.setHeader("Cache-Control", "no-store");
  try {
    const report = await getSearchConsoleReport(req.query as Record<string, unknown>);
    return res.json({ success: true, ...report });
  } catch (error) {
    if (error instanceof SearchConsoleError) return res.status(error.status).json({ success: false, connected: false, code: error.code, message: error.message });
    return res.status(503).json({ success: false, connected: false, code: "unavailable", message: "Search Console is temporarily unavailable." });
  }
}
