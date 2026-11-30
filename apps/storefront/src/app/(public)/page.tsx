import type { Metadata } from "next";
import Link from "next/link";
import { HomeAgendaTeaser } from "@/components/home/HomeAgendaTeaser";
import { HomeDiscoverBlock } from "@/components/home/HomeDiscoverBlock";
import { HomeHero } from "@/components/home/HomeHero";
import { HomeHobbyChips } from "@/components/home/HomeHobbyChips";
import { HomeJourneySection } from "@/components/home/HomeJourneySection";
import { HomeMakers } from "@/components/home/HomeMakers";
import { HomeProductRail } from "@/components/home/HomeProductRail";
import { HomeProvidersCta } from "@/components/home/HomeProvidersCta";
import { SocialFollowBanner } from "@/components/home/SocialFollowBanner";
import { SOCIAL_PROFILE_URLS } from "@/config/social";
import { JsonLd } from "@/components/seo/JsonLd";
import { Container } from "@/components/ui/container";
import { ResumableProjectStrip } from "@/components/home/ResumableProjectStrip";
import { homeHeroCopy } from "@/lib/markets/discovery-preference";
import { MARKETS } from "@/lib/markets/config";
import type { MarketResolution } from "@/lib/markets/resolve";
import { buildRegionalPageMetadata } from "@/lib/markets/regional-seo";
import { marketSeoDecision } from "@/lib/markets/seo-policy";
import {
  getHomePageData,
  homeWeekendAgendaHref,
} from "@/lib/services/home-page";
import { absoluteUrl } from "@/lib/seo";

export const revalidate = 300;

/**
 * The homepage is the same page for every anonymous reader. Resolving the
 * market from the request host turned it into a dynamic route and made
 * `revalidate = 300` a no-op; it now builds against the BE market, which is
 * the only market with a host and an indexed canonical today.
 */
const DEFAULT_MARKET_RESOLUTION: MarketResolution = {
  market: MARKETS.BE,
  trustedHost: true,
  preview: false,
  ignoredResidenceCountry: null,
};

export async function generateMetadata(): Promise<Metadata> {
  return buildRegionalPageMetadata({
    path: "/",
    decision: marketSeoDecision(DEFAULT_MARKET_RESOLUTION),
  });
}

export default async function HomePage() {
  const seo = marketSeoDecision(DEFAULT_MARKET_RESOLUTION);
  const marketCode = DEFAULT_MARKET_RESOLUTION.market.marketCode;
  const origin = seo.canonicalOrigin;
  const hero = homeHeroCopy(marketCode);
  const data = await getHomePageData(marketCode).catch(() => ({
    domainsWithLiveContent: [],
    featuredEvents: [],
    journey: null,
    upcomingWorkshops: [],
    homeMakeItems: [],
    makers: [],
    materials: [],
    makersmarkt: [],
  }));

  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Hobbysalon",
    url: absoluteUrl("/", origin),
    logo: absoluteUrl("/logo.png", origin),
    description:
      "Creatief platform voor workshops, makers, hobbywinkels, evenementen en creatieve inspiratie in België en Nederland.",
    sameAs: SOCIAL_PROFILE_URLS,
  };

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Hobbysalon",
    url: absoluteUrl("/", origin),
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: absoluteUrl("/zoeken?q={search_term_string}", origin),
      },
      "query-input": "required name=search_term_string",
    },
  };

  const heroImage =
    data.upcomingWorkshops.find((w) => w.featured_image_url?.trim())
      ?.featured_image_url ?? null;

  return (
    <>
      <JsonLd data={[orgSchema, websiteSchema]} />

      <HomeHero
        weekendHref={homeWeekendAgendaHref()}
        imageSrc={heroImage}
        title={hero.title}
        intro={hero.intro}
      />

      <ResumableProjectStrip />

      <div className="border-b border-[var(--border)] bg-[var(--section-alt)]">
        <Container className="py-8 sm:py-10">
          <HomeHobbyChips domains={data.domainsWithLiveContent} />
        </Container>
      </div>

      <Container className="flex flex-col gap-14 py-10 sm:gap-16 sm:py-14">
        <HomeAgendaTeaser events={data.featuredEvents} />

        {data.journey ? <HomeJourneySection journey={data.journey} /> : null}

        <SocialFollowBanner />

        <HomeDiscoverBlock
          workshops={data.upcomingWorkshops}
          makeItems={data.homeMakeItems}
        />

        <HomeProductRail
          title="Materialen voor je project"
          lead="Wol, papier, klei en meer van hobbywinkels in België en Nederland."
          href="/materials"
          ctaLabel="Alle materialen"
          products={data.materials}
        />

        <HomeProductRail
          title="Rechtstreeks van makers"
          lead="Handgemaakte creaties en restanten. Kies iets unieks of vraag de maker."
          href="/creators"
          ctaLabel="Naar de makersmarkt"
          products={data.makersmarkt}
        />

        <HomeMakers makers={data.makers} />
      </Container>

      <HomeProvidersCta />
    </>
  );
}
