import HomePageClient, { type OnTrendItem, type AlwaysInItItem, type BannerGroup } from "./HomePageClient";
import { compactHomeProducts } from "@/lib/home-product-data";

export default async function HomePage() {
  let initialBanners: BannerGroup[] = [];
  const api = (process.env.API_URL || process.env.NEXT_PUBLIC_API_URL ||
    (process.env.NODE_ENV === "development" ? "http://localhost:5000" : "https://backend.hivrasoft.com")).replace(/\/$/, "");
  const deliveryRevision = await fetch(`${api}/api/storefront/cloudinary-delivery`, {
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  }).then(async (response) => {
    if (!response.ok) return undefined;
    const body = await response.json();
    return typeof body?.revision === "string" ? body.revision : undefined;
  }).catch(() => undefined);
  async function readSection<T>(path: string, field: string): Promise<T[] | undefined> {
    try {
      const response = await fetch(`${api}${path}`, {
        ...(deliveryRevision === undefined
          ? { cache: "no-store" }
          : { next: { revalidate: 60 }, headers: { "X-Cloudinary-Delivery-Revision": deliveryRevision } }),
        signal: AbortSignal.timeout(5000),
      });
      if (!response.ok) return undefined;
      const body = await response.json();
      return Array.isArray(body?.[field]) ? body[field] : undefined;
    } catch {
      return undefined; // The client independently retries missing sections.
    }
  }
  const [banners, trends, always] = await Promise.all([
    readSection<BannerGroup>("/api/banners/active", "data"),
    readSection<OnTrendItem>("/api/on-trend-picks", "items"),
    readSection<AlwaysInItItem>("/api/always-in-it", "items"),
  ]);
  initialBanners = banners || [];

  return <HomePageClient initialBanners={initialBanners} initialDeliveryRevision={deliveryRevision}
    initialTrendItems={trends && compactHomeProducts(trends)}
    initialAlwaysItems={always && compactHomeProducts(always)} />;
}
