import type { MetadataRoute } from "next";
import { shopProducts } from "@/lib/data/products";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://www.madebyindividual.com";
  const now = new Date();

  // Live pages only. Shipping, returns, checkout, order tracking, rewards and
  // accounts are dead while the shop is paused, so they stay out.
  const staticRoutes: { path: string; priority: number }[] = [
    { path: "", priority: 1 },
    { path: "/ai", priority: 0.9 },
    { path: "/contact", priority: 0.8 },
    { path: "/about", priority: 0.7 },
    { path: "/fit", priority: 0.7 },
    { path: "/faq", priority: 0.6 },
    // Examples, not for sale — low priority
    { path: "/shop", priority: 0.3 },
    { path: "/privacy", priority: 0.1 },
    { path: "/terms", priority: 0.1 },
  ];

  const pages = staticRoutes.map(({ path, priority }) => ({
    url: `${base}${path}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority,
  }));

  const productRoutes = shopProducts.map((p) => ({
    url: `${base}/shop/${p.slug}`,
    lastModified: now,
    changeFrequency: "yearly" as const,
    priority: 0.3,
  }));

  return [...pages, ...productRoutes];
}
