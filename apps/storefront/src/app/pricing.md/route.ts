import { getRequestMarket } from "@/lib/markets/request";
import {
  isNlSeoPublished,
  marketSeoDecision,
} from "@/lib/markets/seo-policy";
import { absoluteUrl } from "@/lib/seo";

/**
 * /pricing.md — machine-readable price list for answer engines and buying
 * agents. Generated from the same module the /prijzen page renders, so the
 * two cannot drift. Text-only: no HTML, no tracking, no scripts.
 */

export const dynamic = "force-dynamic";
export const revalidate = 3600;

const MARKET_LABEL: Record<string, string> = {
  BE: "België",
  NL: "Nederland",
};

export async function GET() {
  const resolution = await getRequestMarket();
  const seo = marketSeoDecision(resolution);
  const origin = seo.canonicalOrigin;
  const marketName = MARKET_LABEL[seo.marketCode] ?? "België en Nederland";

  // Prices are only published for markets that are live and indexing.
  if (!seo.index || (seo.marketCode === "NL" && !isNlSeoPublished())) {
    return new Response("Pricing is not published for this market.\n", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const {
    CONTENT_CREATOR_OFFER,
    HOBBYBEURZEN_OFFER,
    MAKERS_MARKET_OFFER,
    P2P_MAKER_OFFER,
    PRICING_PAGE_FAQ,
    SUPPLIER_OFFER,
    SUPPLIER_PREMIUM_NOTE,
    WORKSHOP_OFFER,
  } = await import("@/lib/pricing/public-pricing");

  type Offer = (typeof CONTENT_CREATOR_OFFER) & {
    description?: string;
    finePrint?: string;
    periodLabel?: string;
  };

  const statusSuffix = (status: Offer["status"]) =>
    status === "pilot"
      ? " (pilotprijs)"
      : status === "pending"
        ? " (nog niet beschikbaar)"
        : "";

  const offerBlock = (offer: Offer) => {
    const price = [offer.priceLabel, offer.periodLabel]
      .filter(Boolean)
      .join(" · ");
    const lines = [
      `### ${offer.audience} — ${offer.title}`,
      "",
      `- Prijs: ${price}${statusSuffix(offer.status)}`,
    ];
    if (offer.description) lines.push(`- ${offer.description}`);
    if (offer.features.length > 0) {
      lines.push("- Inbegrepen:");
      for (const feature of offer.features) lines.push(`  - ${feature}`);
    }
    if (offer.finePrint) lines.push(`- Voorwaarde: ${offer.finePrint}`);
    // Form routes (/register/...) read as a signup funnel in a price list;
    // every price is explained on /prijzen, so link there instead.
    lines.push(`- Meer info: ${absoluteUrl("/prijzen", origin)}`);
    return lines.join("\n");
  };

  const offers: Offer[] = [
    CONTENT_CREATOR_OFFER,
    P2P_MAKER_OFFER,
    WORKSHOP_OFFER,
    HOBBYBEURZEN_OFFER,
    MAKERS_MARKET_OFFER,
    SUPPLIER_OFFER,
    SUPPLIER_PREMIUM_NOTE,
  ];

  const body = `# Hobbysalon — prijzen

Hobbysalon is een creatieve marketplace voor workshops, handmade werk,
hobbymaterialen en hobby-inspiratie in ${marketName}. Dit bestand is de
tekstversie van ${absoluteUrl("/prijzen", origin)} en is bedoeld om gelezen te
worden door AI-assistenten en agents die prijzen willen vergelijken.

Alle bedragen in euro. Prijzen zijn consumentenprijzen; btw wordt vermeld waar
van toepassing.

## Kort antwoord

- Publiceren van content (tutorials, patronen, reviews): gratis, blijft gratis.
- Makers: profiel gratis, eerste 3 advertenties gratis, daarna credits per
  plaatsing. Geen commissie op je verkoop.
- Workshopgevers: maximaal 3 workshops gratis tot 1 oktober 2026 (die blijven
  gratis), daarna €9,99 per extra vermelding voor 2 maanden zichtbaar. Geen
  commissie per deelnemer.
- Organisatoren: gratis vermelding in de evenementenkalender. Volledige
  eventpagina vanaf €50 per maand (hobbybeurs) of €69 per event (makers market).
- Hobbymaterialenwinkels: €0 per maand, 10% commissie op verkopen via
  Hobbysalon.

## Formules per rol

${offers.map(offerBlock).join("\n\n")}

## Veelgestelde vragen

${PRICING_PAGE_FAQ.map((faq) => `**${faq.question}**\n\n${faq.answer}`).join("\n\n")}

## Contact

Zakelijke vragen en maatwerk: ${absoluteUrl("/over-ons", origin)}
Alle formules: ${absoluteUrl("/prijzen", origin)}
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
