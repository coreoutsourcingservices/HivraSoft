import type { NextFunction, Request, Response } from "express";
import { currentCloudinaryCredentials } from "../services/cloudinary-settings.service";

const LEGACY_CLOUD_NAME = "aemcaigs";

/** Serve legacy asset references from the currently configured Cloudinary account. */
export function rewriteLegacyCloudinaryDelivery(
  _req: Request,
  res: Response,
  next: NextFunction,
) {
  const targetCloud = currentCloudinaryCredentials().cloudName.trim();
  if (!targetCloud || targetCloud === LEGACY_CLOUD_NAME) return next();

  const send = res.send.bind(res);
  res.send = ((body?: unknown) => {
    const contentType = String(res.getHeader("Content-Type") || "");
    if (
      typeof body === "string" &&
      contentType.toLowerCase().includes("application/json")
    ) {
      body = body.replace(
        new RegExp(`https?:\\/\\/res\\.cloudinary\\.com\\/${LEGACY_CLOUD_NAME}\\/`, "g"),
        `https://res.cloudinary.com/${targetCloud}/`,
      );
    }
    return send(body as never);
  }) as Response["send"];

  next();
}
