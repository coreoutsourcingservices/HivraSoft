import HomePageClient, { type BannerGroup } from "./HomePageClient";

export default async function HomePage() {
  let initialBanners: BannerGroup[] = [];
  const api = (process.env.API_URL || process.env.NEXT_PUBLIC_API_URL ||
    (process.env.NODE_ENV === "development" ? "http://localhost:5000" : "https://backend.hivrasoft.com")).replace(/\/$/, "");
  try {
    const response = await fetch(`${api}/api/banners/active`, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(5000),
    });
    if (response.ok) {
      const body = await response.json();
      if (Array.isArray(body?.data)) initialBanners = body.data;
    }
  } catch {
    // Client fetching remains available if the banner API is temporarily unavailable.
  }
  return <HomePageClient initialBanners={initialBanners} />;
}
