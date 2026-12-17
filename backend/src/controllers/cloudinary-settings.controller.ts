import type { Request, Response } from "express";
import { currentCloudinaryCredentials, saveCloudinarySettings } from "../services/cloudinary-settings.service";

export function getCloudinarySettings(_req: Request, res: Response) {
  const credentials = currentCloudinaryCredentials();
  return res.json({ success: true, settings: { cloudName: credentials.cloudName, apiKey: credentials.apiKey, secretConfigured: Boolean(credentials.apiSecret) } });
}
export async function updateCloudinarySettings(req: Request, res: Response) {
  try {
    const input = req.body || {};
    for (const key of ["cloudName", "apiKey", "apiSecret"] as const) {
      if (input[key] !== undefined && (typeof input[key] !== "string" || input[key].length > 300)) return res.status(400).json({ success: false, message: `Invalid ${key} value.` });
    }
    const settings = await saveCloudinarySettings(input);
    return res.json({ success: true, message: "Cloudinary settings verified and saved securely.", settings });
  } catch (error) {
    return res.status(400).json({ success: false, message: error instanceof Error ? error.message : "Unable to save Cloudinary settings." });
  }
}
