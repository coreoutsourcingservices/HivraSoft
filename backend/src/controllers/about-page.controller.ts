import type { Request, Response } from "express";
import AboutPageSettings, { type AboutPageImageSetting } from "../models/AboutPageSettings.model";

export const ABOUT_IMAGE_SLOTS = [
  "hero", "story", "philosophy", "comfort1", "comfort2", "comfort3",
  "quality1", "quality2", "quality3", "women", "men", "vision",
  "design", "inclusive", "essentials", "trust", "family",
] as const;

const emptySettings = () => Object.fromEntries(
  ABOUT_IMAGE_SLOTS.map((slot) => [slot, null])
);

export async function getPublicAboutPageImages(_req: Request, res: Response) {
  try {
    const settings = await AboutPageSettings.findOne({ key: "about-us" }).lean();
    return res.status(200).json({ success: true, images: { ...emptySettings(), ...(settings?.images || {}) } });
  } catch {
    return res.status(200).json({ success: true, images: emptySettings() });
  }
}

export async function getAdminAboutPageImages(_req: Request, res: Response) {
  const settings = await AboutPageSettings.findOne({ key: "about-us" }).lean();
  return res.status(200).json({ success: true, images: { ...emptySettings(), ...(settings?.images || {}) } });
}

export async function saveAdminAboutPageImages(req: Request, res: Response) {
  const input = req.body?.images;
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return res.status(400).json({ success: false, message: "Provide About page image settings." });
  }

  const images: Record<string, AboutPageImageSetting> = {};
  for (const slot of ABOUT_IMAGE_SLOTS) {
    const value = input[slot];
    if (!value) continue;
    if (typeof value.url !== "string" || !value.url.startsWith("https://res.cloudinary.com/") || typeof value.publicId !== "string") {
      return res.status(400).json({ success: false, message: `Upload a valid Cloudinary image for ${slot}.` });
    }
    const clamp = (value: unknown, fallback: number, min: number, max: number) => {
      const number = Number(value);
      return Number.isFinite(number) ? Math.min(max, Math.max(min, number)) : fallback;
    };
    images[slot] = {
      url: value.url.slice(0, 2048),
      publicId: value.publicId.slice(0, 255),
      x: clamp(value.x, 50, 0, 100),
      y: clamp(value.y, 50, 0, 100),
      zoom: clamp(value.zoom, 100, 100, 160),
    };
  }

  const settings = await AboutPageSettings.findOneAndUpdate(
    { key: "about-us" },
    { $set: { images } },
    { upsert: true, new: true, runValidators: true }
  ).lean();
  return res.status(200).json({ success: true, message: "About page images saved.", images: { ...emptySettings(), ...(settings?.images || {}) } });
}
