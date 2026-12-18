/** Return a lightweight Cloudinary delivery URL without changing the saved source URL. */
export function getAboutImageDeliveryUrl(url?: string | null): string | undefined {
  if (!url) return undefined;
  try {
    const parsed = new URL(url);
    if (parsed.hostname !== "res.cloudinary.com" || !parsed.pathname.includes("/image/upload/")) return url;
    parsed.pathname = parsed.pathname.replace("/image/upload/", "/image/upload/f_auto,q_auto,w_1600/");
    return parsed.toString();
  } catch {
    return url;
  }
}
