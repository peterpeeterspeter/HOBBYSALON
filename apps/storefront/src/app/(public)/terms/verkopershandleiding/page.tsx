import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { buildPageMetadata } from "@/lib/seo";

const GUIDE_PATH = "/documenten/verkopershandleiding-hobbysalon-v1.0.pdf";
const GUIDE_FILENAME = "Hobbysalon verkopershandleiding.pdf";
const PACK_PATH = "/documenten/informatiepakket-winkels-hobbysalon-v1.0.pdf";
const PACK_FILENAME = "Hobbysalon informatiepakket voor winkels.pdf";

export const metadata: Metadata = buildPageMetadata({
  title: "Verkopershandleiding",
  description:
    "Verkopershandleiding Hobbysalon: het informatiepakket voor winkels in hobbymaterialen — bereik, kosten, betaling, logistiek, retouren, technische koppeling en marketing.",
  path: "/terms/verkopershandleiding",
});

export default function VerkopershandleidingPage() {
  return (
    <Container className="py-16 md:py-24">
      <div className="mx-auto max-w-3xl">
        <p className="text-sm text-muted-foreground">
          <Link
            href="/terms"
            className="font-semibold text-[var(--accent)] underline underline-offset-4"
          >
            Algemene voorwaarden
          </Link>{" "}
          / Verkopershandleiding
        </p>

        <h1 className="mt-3 text-3xl font-bold font-[family-name:var(--font-heading)] md:text-4xl">
          Verkopershandleiding
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Informatiepakket voor winkels in hobbymaterialen · versie 1.0, 30
          november 2026
        </p>

        <div className="mt-10 space-y-8 text-[var(--foreground)]">
          <section>
            <p className="text-muted-foreground">
              Deze handleiding legt uit hoe verkopen via Hobbysalon werkt voor
              professionele winkels: het bereik, de kosten, de betaling en
              uitbetaling, de logistiek, de retouren, de technische koppeling en
              de marketingmogelijkheden. Ze hoort bij de{" "}
              <Link
                href="/terms/verkopers"
                className="font-semibold text-[var(--accent)] underline underline-offset-4"
              >
                Verkopersovereenkomst
              </Link>{" "}
              en de{" "}
              <Link
                href="/terms"
                className="font-semibold text-[var(--accent)] underline underline-offset-4"
              >
                Algemene voorwaarden
              </Link>
              .
            </p>
          </section>

          <section
            className="rounded-xl border border-[var(--border-strong)] bg-[var(--section-alt)] px-5 py-5"
            aria-label="Verkopershandleiding downloaden"
          >
            <h2 className="text-lg font-semibold">
              Verkopershandleiding Hobbysalon v1.0 (PDF)
            </h2>
            <p className="mt-2 text-muted-foreground">
              5 pagina&apos;s: wat Hobbysalon is, het bereik, hoe verkopen werkt,
              de kosten, betaling en facturatie, logistiek, retouren en
              geschillen, de technische koppeling, zichtbaarheid en marketing, en
              hoe je met een proef start.
            </p>
            <p className="mt-4 flex flex-wrap gap-x-5 gap-y-3 text-base">
              <a
                href={GUIDE_PATH}
                download={GUIDE_FILENAME}
                className="font-semibold text-[var(--accent)] underline underline-offset-4"
              >
                Download de PDF
              </a>
              <a
                href={GUIDE_PATH}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[var(--accent)] underline underline-offset-4"
              >
                Open in je browser
              </a>
            </p>
          </section>

          <section
            className="rounded-xl border border-[var(--border-strong)] bg-[var(--section-alt)] px-5 py-5"
            aria-label="Informatiepakket voor winkels downloaden"
          >
            <h2 className="text-lg font-semibold">
              Informatiepakket voor winkels (PDF)
            </h2>
            <p className="mt-2 text-muted-foreground">
              De brochure-versie van de handleiding: een beknopt overzicht van
              het bereik, de kosten en het verkoopproces, in vier stappen naar
              live.
            </p>
            <p className="mt-4 flex flex-wrap gap-x-5 gap-y-3 text-base">
              <a
                href={PACK_PATH}
                download={PACK_FILENAME}
                className="font-semibold text-[var(--accent)] underline underline-offset-4"
              >
                Download de PDF
              </a>
              <a
                href={PACK_PATH}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[var(--accent)] underline underline-offset-4"
              >
                Open in je browser
              </a>
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold">Samenvatting</h2>
            <ul className="mt-2 space-y-2 text-muted-foreground">
              <li>
                <strong>Basisformule:</strong> €0 per maand, geen instapkosten en
                geen minimumduur.
              </li>
              <li>
                <strong>Commissie:</strong> 10% van de productprijs inclusief
                verkoop-btw, na productkortingen en exclusief verzendkosten. De
                btw op de commissie komt daarbij.
              </li>
              <li>
                <strong>Bereik:</strong> circa 45.000 abonnees op de
                Hobbysalon-nieuwsbrief, waarvan 12.250 actief in de afgelopen
                twaalf maanden.
              </li>
              <li>
                <strong>Betaling en uitbetaling:</strong> de koper betaalt op
                Hobbysalon; Stripe Connect Express stort het beschikbare saldo
                uit volgens je uitbetalingsschema.
              </li>
              <li>
                <strong>Logistiek:</strong> je verzendt uit eigen voorraad of via
                een fulfilmentpartner en bepaalt zelf je leverlanden,
                verzendkosten en levertijden.
              </li>
              <li>
                <strong>Technische koppeling:</strong> voeg producten handmatig
                toe in het verkopersportaal of via een CSV-proefimport uit je
                webshop.
              </li>
              <li>
                <strong>Starten:</strong> de basisformule heeft geen
                minimumduur. Begin met een proefbestelling om betaling, levering,
                retour en afrekening te testen.
              </li>
            </ul>
            <p className="mt-3 text-sm text-muted-foreground">
              Deze samenvatting is informatief. Bij verschillen geldt de tekst in
              de PDF.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold">Vragen</h2>
            <p className="mt-2 text-muted-foreground">
              Vragen over de handleiding of de afspraken? Mail naar{" "}
              <a
                href="mailto:info@hobbysalon.be"
                className="font-semibold text-[var(--accent)] underline underline-offset-4"
              >
                info@hobbysalon.be
              </a>
              . Meld je aan als professionele verkoper via{" "}
              <Link
                href="/register/merchant"
                className="font-semibold text-[var(--accent)] underline underline-offset-4"
              >
                Je winkel aanmelden
              </Link>
              .
            </p>
            <p className="mt-2 text-muted-foreground">
              Verkoop je als particulier? Dan gelden de{" "}
              <Link
                href="/terms/makersmarkt"
                className="font-semibold text-[var(--accent)] underline underline-offset-4"
              >
                Makersmarktvoorwaarden
              </Link>
              .
            </p>
            <p className="mt-2 text-muted-foreground">
              Geef je workshops of cursussen? Dan geldt de{" "}
              <Link
                href="/terms/workshopgevers"
                className="font-semibold text-[var(--accent)] underline underline-offset-4"
              >
                Workshopgeversovereenkomst
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </Container>
  );
}