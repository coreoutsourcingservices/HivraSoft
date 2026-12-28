import type { NextFunction, Request, Response } from "express";
import { currentCloudinaryDelivery } from "../services/cloudinary-settings.service";

const LEGACY_CLOUD_NAMES = ["aemcaigs", "gpotfar4"];

/** Serve legacy asset references from the currently configured Cloudinary account. */
export function rewriteLegacyCloudinaryDelivery(
  _req: Request,
  res: Response,
  next: NextFunction,
) {
  const { cloudName, previousCloudNames } = currentCloudinaryDelivery();
  if (!cloudName) return next();
  const legacyCloudNames = new Set([...LEGACY_CLOUD_NAMES, ...previousCloudNames]);

  const send = res.send.bind(res);
  res.send = ((body?: unknown) => {
    const contentType = String(res.getHeader("Content-Type") || "");
    if (
      typeof body === "string" &&
      contentType.toLowerCase().includes("application/json")
    ) {
      body = body.replace(
        /https?:\/\/res\.cloudinary\.com\/([a-z0-9_-]+)\/(image\/upload\/)/gi,
        (url, sourceCloud: string, path: string) =>
          sourceCloud !== cloudName && legacyCloudNames.has(sourceCloud)
            ? `https://res.cloudinary.com/${cloudName}/${path}`
            : url,
      );
    }
    return send(body as never);
  }) as Response["send"];

  next();
}
