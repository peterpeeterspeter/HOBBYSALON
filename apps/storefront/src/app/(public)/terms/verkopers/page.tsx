import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { buildPageMetadata } from "@/lib/seo";

const PDF_PATH = "/documenten/verkopersovereenkomst-hobbysalon-v1.1.pdf";
const PDF_FILENAME = "Verkopersovereenkomst Hobbysalon v1.1.pdf";

export const metadata: Metadata = buildPageMetadata({
  title: "Verkopersovereenkomst",
  description:
    "De Verkopersovereenkomst Hobbysalon voor professionele verkopers, met de Tarievenbijlage: €0 vaste kosten en 10% commissie op de productprijs.",
  path: "/terms/verkopers",
});

export default function VerkopersovereenkomstPage() {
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
          / Verkopersovereenkomst
        </p>

        <h1 className="mt-3 text-3xl font-bold font-[family-name:var(--font-heading)] md:text-4xl">
          Verkopersovereenkomst
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Professionele verkoop van hobbymaterialen · versie 1.1, 29 november 2026
        </p>

        <div className="mt-10 space-y-8 text-[var(--foreground)]">
          <section>
            <p className="text-muted-foreground">
              Deze overeenkomst geldt tussen 11380 BV (handelend onder de naam
              Hobbysalon) en de onderneming die hobbymaterialen verkoopt via
              Hobbysalon. De Tarievenbijlage maakt deel uit van de overeenkomst.
              De volledige tekst lees of download je hieronder.
            </p>
          </section>

          <section
            className="rounded-xl border border-[var(--border-strong)] bg-[var(--section-alt)] px-5 py-5"
            aria-label="Verkopersovereenkomst downloaden"
          >
            <h2 className="text-lg font-semibold">
              Verkopersovereenkomst Hobbysalon v1.1 (PDF)
            </h2>
            <p className="mt-2 text-muted-foreground">
              8 pagina&apos;s, inclusief de Tarievenbijlage professionele
              verkopers en het ondertekeningsblok.
            </p>
            <p className="mt-4 flex flex-wrap gap-x-5 gap-y-3 text-base">
              <a
                href={PDF_PATH}
                download={PDF_FILENAME}
                className="font-semibold text-[var(--accent)] underline underline-offset-4"
              >
                Download de PDF
              </a>
              <a
                href={PDF_PATH}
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
                <strong>Basisformule:</strong> €0 per maand, geen instapkosten.
              </li>
              <li>
                <strong>Commissie:</strong> 10% van de productprijs inclusief
                eventuele verkoop-btw, na productkortingen en zonder
                verzendkosten. De btw op de commissie komt daarbij.
              </li>
              <li>
                <strong>Rekenvoorbeeld:</strong> bij een productprijs van € 40,00
                is de commissie € 4,00 (€ 4,84 inclusief btw). Verzending en de
                kosten van de betaalpartner staan daar los van.
              </li>
              <li>
                <strong>Betaalpartner:</strong> de betaalfunctie werkt met Stripe
                Connect. Je opent daarvoor een Stripe-rekening.
              </li>
              <li>
                <strong>Facturatie:</strong> Hobbysalon stuurt elke maand één
                verzamelfactuur voor de commissie via Peppol.
              </li>
              <li>
                <strong>Opzegging:</strong> je kan op elk moment kosteloos
                opzeggen via info@hobbysalon.be.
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
              Vragen over deze overeenkomst? Mail naar{" "}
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
              . Wil je eerst weten hoe verkopen via Hobbysalon in de praktijk
              werkt? Bekijk de{" "}
              <Link
                href="/terms/verkopershandleiding"
                className="font-semibold text-[var(--accent)] underline underline-offset-4"
              >
                Verkopershandleiding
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