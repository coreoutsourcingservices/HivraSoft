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

function getDatabaseCloudinaryImages(images?: Record<string, AboutPageImageSetting> | null) {
  const saved = images || {};
  return Object.fromEntries(ABOUT_IMAGE_SLOTS.map((slot) => {
    const image = saved[slot];
    return [slot, image?.url?.startsWith("https://res.cloudinary.com/") ? image : null];
  }));
}

export async function getPublicAboutPageImages(_req: Request, res: Response) {
  try {
    const settings = await AboutPageSettings.findOne({ key: "about-us" }).lean();
    return res.status(200).json({ success: true, images: getDatabaseCloudinaryImages(settings?.images) });
  } catch {
    return res.status(200).json({ success: true, images: emptySettings() });
  }
}

export async function getAdminAboutPageImages(_req: Request, res: Response) {
  const settings = await AboutPageSettings.findOne({ key: "about-us" }).lean();
  return res.status(200).json({ success: true, images: getDatabaseCloudinaryImages(settings?.images) });
}

export async function saveAdminAboutPageImages(req: Request, res: Response) {
  const slot = req.body?.slot;
  const value = req.body?.image;
  if (typeof slot !== "string" || !ABOUT_IMAGE_SLOTS.includes(slot as typeof ABOUT_IMAGE_SLOTS[number])) {
    return res.status(400).json({ success: false, message: "Choose an About photo section to save." });
  }

  const update: { $set: Record<string, unknown>; $unset?: Record<string, 1> } = { $set: { key: "about-us" } };
  if (value == null) {
    update.$unset = { [`images.${slot}`]: 1 };
  } else {
    const validCloudinaryUrl = typeof value.url === "string" && value.url.startsWith("https://res.cloudinary.com/");
    if (!validCloudinaryUrl || typeof value.publicId !== "string" || !value.publicId.trim()) {
      return res.status(400).json({ success: false, message: `Choose a valid About photo for ${slot}.` });
    }
    const clamp = (input: unknown, fallback: number, min: number, max: number) => {
      const number = Number(input);
      return Number.isFinite(number) ? Math.min(max, Math.max(min, number)) : fallback;
    };
    update.$set[`images.${slot}`] = {
      url: value.url.slice(0, 2048),
      publicId: value.publicId.slice(0, 255),
      x: clamp(value.x, 50, 0, 100),
      y: clamp(value.y, 50, 0, 100),
      zoom: clamp(value.zoom, 100, 100, 160),
    } satisfies AboutPageImageSetting;
  }

  const settings = await AboutPageSettings.findOneAndUpdate(
    { key: "about-us" },
    update,
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: false }
  ).lean();
  return res.status(200).json({ success: true, message: "About page images saved.", images: getDatabaseCloudinaryImages(settings?.images) });
}
