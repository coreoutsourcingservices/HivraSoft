"use client";

import type { ImgHTMLAttributes } from "react";
import { homeBannerImage } from "@/lib/home-banner-image";

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> & { src?: string };

/** Responsive delivery scoped to homepage cards; original URL is the error fallback. */
export default function HomeProductImage({ src, sizes = "(max-width: 767px) 70vw, (max-width: 1023px) 50vw, 33vw", loading = "lazy", onError, ...props }: Props) {
  if (!src) return null;
  return <img {...props} src={homeBannerImage(src, 960)}
    srcSet={[320, 480, 768, 960, 1440].map(width => `${homeBannerImage(src, width)} ${width}w`).join(", ")}
    sizes={sizes} loading={loading} decoding="async"
    onError={event => {
      event.currentTarget.removeAttribute("srcset");
      if (event.currentTarget.getAttribute("src") !== src) event.currentTarget.src = src;
      onError?.(event);
    }} />;
}
