import gplay from "google-play-scraper";
import store from "app-store-scraper";

export type StoreType = "google-play" | "app-store";

export interface FetchedReviews {
  appName: string;
  platform: StoreType;
  reviews: string[];
  totalFetched: number;
}

function detectPlatform(url: string): { platform: StoreType; appId: string } | null {
  const gpMatch = url.match(/play\.google\.com\/store\/apps\/details\?.*id=([\w.]+)/);
  if (gpMatch) return { platform: "google-play", appId: gpMatch[1] };

  const gpIdMatch = url.match(/^([\w.]+)$/) && url.includes(".");
  if (gpIdMatch) {
    if (url.split(".").length >= 2 && !url.includes("apple")) {
      return { platform: "google-play", appId: url };
    }
  }

  const iosUrlMatch = url.match(/apps\.apple\.com\/[a-z]{2}\/app\/[^/]+\/id(\d+)/);
  if (iosUrlMatch) return { platform: "app-store", appId: iosUrlMatch[1] };

  const iosIdMatch = url.match(/\/id(\d+)/);
  if (iosIdMatch) return { platform: "app-store", appId: iosIdMatch[1] };

  if (/^\d+$/.test(url.trim())) return { platform: "app-store", appId: url.trim() };

  if (url.includes("apple") || url.includes("apps.apple")) {
    const numMatch = url.match(/(\d{8,12})/);
    if (numMatch) return { platform: "app-store", appId: numMatch[1] };
  }

  if (url.includes("play.google") || url.includes("google-play")) {
    const idMatch = url.match(/id=([\w.]+)/);
    if (idMatch) return { platform: "google-play", appId: idMatch[1] };
  }

  return null;
}

export async function fetchStoreReviews(url: string, maxReviews = 100): Promise<FetchedReviews> {
  const detected = detectPlatform(url.trim());
  if (!detected) {
    throw new Error(
      "Could not detect platform. Please paste a Google Play or App Store URL."
    );
  }

  const { platform, appId } = detected;

  if (platform === "google-play") {
    const appInfo = await gplay.app({ appId }).catch(() => ({ title: appId }));
    const rawReviews = await gplay.reviews({
      appId,
      lang: "en",
      country: "us",
      sort: gplay.sort.NEWEST,
      num: Math.min(maxReviews, 200),
    });

    const reviews = rawReviews.data
      .map((r: any) => r.text?.trim())
      .filter((t: string) => t && t.length > 10);

    return {
      appName: appInfo.title ?? appId,
      platform,
      reviews,
      totalFetched: reviews.length,
    };
  } else {
    const appInfo = await store.app({ id: appId }).catch(() => ({ title: appId }));
    const pages = Math.min(Math.ceil(maxReviews / 50), 4);
    const allReviews: string[] = [];

    for (let page = 1; page <= pages; page++) {
      try {
        const rawReviews = await store.reviews({ id: appId, page, country: "us" });
        const texts = (rawReviews as any[])
          .map((r: any) => r.text?.trim())
          .filter((t: string) => t && t.length > 10);
        allReviews.push(...texts);
      } catch {
        break;
      }
    }

    return {
      appName: (appInfo as any).title ?? appId,
      platform,
      reviews: allReviews.slice(0, maxReviews),
      totalFetched: allReviews.length,
    };
  }
}
