import type { MetadataRoute } from "next";
import { getRequestMarket } from "@/lib/markets/request";
import {
  isNlSeoPublished,
  marketSeoDecision,
} from "@/lib/markets/seo-policy";
import { absoluteUrl } from "@/lib/seo";

const PRIVATE_DISALLOW = [
  "/api",
  "/auth",
  "/cart",
  "/checkout",
  "/dashboard",
  "/favorites",
  "/login",
  "/profile",
  "/register",
] as const;

export default async function robots(): Promise<MetadataRoute.Robots> {
  const resolution = await getRequestMarket();
  const seo = marketSeoDecision(resolution);
  const origin = seo.canonicalOrigin;

  // NL stays non-indexable until the controlled launch (flag + live + index).
  if (seo.marketCode === "NL" && !isNlSeoPublished()) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
      host: origin,
    };
  }

  if (!seo.index) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
      host: origin,
    };
  }

  const sitemaps =
    seo.marketCode === "NL"
      ? [absoluteUrl("/sitemap.xml", origin)]
      : [
          absoluteUrl("/sitemap.xml", origin),
          absoluteUrl("/sitemap-news.xml", origin),
        ];

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [...PRIVATE_DISALLOW],
    },
    sitemap: sitemaps,
    host: origin,
  };
}

/**
 * Deliberately not implemented here: a block of named AI user agents, or a
 * Content-Signal header in this file.
 *
 * Technical AEO findings for this site, recorded next to the file they belong
 * to so they are not lost:
 *  - hobbysalon.nl/robots.txt is hand-written and lists no AI rules at all,
 *    while .be is served by Cloudflare's managed content-signal ruleset, which
 *    still emits 31 `Disallow: /` blocks (GPTBot, ClaudeBot, Google-Extended,
 *    GoogleOther, CCBot, ...) under "BEGIN Cloudflare Managed content". The
 *    dashboard toggle for AI bots being off is not the same as this file
 *    being clean; the two markets behave in opposite ways to every answer
 *    engine.
 *  - /llms.txt, /llms-full.txt and /pricing.md returned 404 on both hosts.
 *  - Article pages returned `private, no-store` with x-vercel-cache: MISS on
 *    every request, so each crawler fetch reached the origin.
 *  - robots.txt declares /sitemap-news.xml, which is valid XML with zero
 *    <url> entries because no published article has article_type "news".
 *  - The sitemap lists /jewelry, which returns 404; the live page is
 *    /jewelry-making.
 */
