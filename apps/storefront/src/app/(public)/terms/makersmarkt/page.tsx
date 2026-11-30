import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { buildPageMetadata } from "@/lib/seo";

const PDF_PATH = "/documenten/makersmarktvoorwaarden-hobbysalon-v1.0.pdf";
const PDF_FILENAME = "Makersmarktvoorwaarden Hobbysalon v1.0.pdf";

export const metadata: Metadata = buildPageMetadata({
  title: "Makersmarktvoorwaarden",
  description:
    "De Makersmarktvoorwaarden van Hobbysalon voor particuliere advertenties: 0% commissie, 3 gratis advertenties en afspraken rechtstreeks tussen koper en maker.",
  path: "/terms/makersmarkt",
});

export default function MakersmarktvoorwaardenPage() {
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
          / Makersmarktvoorwaarden
        </p>

        <h1 className="mt-3 text-3xl font-bold font-[family-name:var(--font-heading)] md:text-4xl">
          Makersmarktvoorwaarden
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Particuliere advertenties · conceptversie 1.0, 29 november 2026
        </p>

        <div className="mt-10 space-y-8 text-[var(--foreground)]">
          <section>
            <p className="text-muted-foreground">
              Verkoop je als particulier een eigen creatie of hobbymateriaal?
              Op de Makersmarkt neemt de koper rechtstreeks contact met je op.
              Hobbysalon rekent 0% commissie op die verkoop. De volledige tekst
              lees of download je hieronder.
            </p>
          </section>

          <section
            className="rounded-xl border border-[var(--border-strong)] bg-[var(--section-alt)] px-5 py-5"
            aria-label="Makersmarktvoorwaarden downloaden"
          >
            <h2 className="text-lg font-semibold">
              Makersmarktvoorwaarden Hobbysalon v1.0 (PDF)
            </h2>
            <p className="mt-2 text-muted-foreground">
              1 pagina, met de artikelen 1 tot en met 4.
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
                <strong>Voor wie:</strong> mensen die buiten hun beroeps- of
                bedrijfsactiviteit aanbieden. Je verklaart dat je als particulier
                handelt. Voor professionele verkoop is er de winkelomgeving.
              </li>
              <li>
                <strong>Afspraken:</strong> prijs, betaling, verzending of
                afhaling en een eventuele retour spreken koper en aanbieder
                rechtstreeks samen af. Hobbysalon toont de advertentie en maakt
                contact mogelijk.
              </li>
              <li>
                <strong>Geen consumentenrecht tussen particulieren:</strong> het
                wettelijke herroepingsrecht van 14 dagen en de wettelijke
                consumentengarantie voor aankopen bij een onderneming gelden niet
                bij een koop tussen particulieren. Jullie eigen afspraken gelden
                wel.
              </li>
              <li>
                <strong>Advertenties en kosten:</strong> je profiel en je eerste
                drie advertenties zijn gratis. Voor extra plaatsingen of
                uitlichting betaal je alleen nadat je de getoonde prijs en
                looptijd hebt aanvaard. De kosten staan los van de verkoop.
              </li>
              <li>
                <strong>Meldingen:</strong> meld onveilig of mogelijk onwettig
                aanbod via info@hobbysalon.be. Hobbysalon kan een advertentie
                weghalen of een account beperken.
              </li>
            </ul>
            <p className="mt-3 text-sm text-muted-foreground">
              Deze samenvatting is informatief. Bij verschillen geldt de tekst in
              de PDF.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold">Andere afspraken</h2>
            <ul className="mt-2 space-y-2 text-muted-foreground">
              <li>
                <Link
                  href="/terms/verkopers"
                  className="font-semibold text-[var(--accent)] underline underline-offset-4"
                >
                  Verkopersovereenkomst
                </Link>{" "}
                — voor professionele verkopers van hobbymaterialen.
              </li>
              <li>
                <Link
                  href="/terms"
                  className="font-semibold text-[var(--accent)] underline underline-offset-4"
                >
                  Algemene voorwaarden
                </Link>{" "}
                — voor bezoekers, kopers en gebruikers van hobbysalon.be.
              </li>
              <li>
                <Link
                  href="/terms/workshopgevers"
                  className="font-semibold text-[var(--accent)] underline underline-offset-4"
                >
                  Workshopgeversovereenkomst
                </Link>{" "}
                — voor het aanbieden van workshops en cursussen.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold">Vragen</h2>
            <p className="mt-2 text-muted-foreground">
              Vragen over deze voorwaarden? Mail naar{" "}
              <a
                href="mailto:info@hobbysalon.be"
                className="font-semibold text-[var(--accent)] underline underline-offset-4"
              >
                info@hobbysalon.be
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </Container>
  );
}