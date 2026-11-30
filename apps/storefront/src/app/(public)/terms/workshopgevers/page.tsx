import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { buildPageMetadata } from "@/lib/seo";

const PDF_PATH = "/documenten/workshopgeversovereenkomst-hobbysalon-v1.0.pdf";
const PDF_FILENAME = "Workshopgeversovereenkomst Hobbysalon v1.0.pdf";

export const metadata: Metadata = buildPageMetadata({
  title: "Workshopgeversovereenkomst",
  description:
    "De Workshopgeversovereenkomst van Hobbysalon voor het aanbieden van workshops en cursussen: geen commissie, deelnemer betaalt rechtstreeks aan de workshopgever, advertenties vanaf €9,99.",
  path: "/terms/workshopgevers",
});

export default function WorkshopgeversovereenkomstPage() {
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
          / Workshopgeversovereenkomst
        </p>

        <h1 className="mt-3 text-3xl font-bold font-[family-name:var(--font-heading)] md:text-4xl">
          Workshopgeversovereenkomst
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Workshops en cursussen · conceptversie 1.0, 30 november 2026
        </p>

        <div className="mt-10 space-y-8 text-[var(--foreground)]">
          <section>
            <p className="text-muted-foreground">
              Bied je workshops of cursussen aan via Hobbysalon? Dan regelt deze
              overeenkomst hoe dat werkt. Je koopt advertenties bij Hobbysalon,
              zonder commissie op je inschrijvingsgeld — deelnemers betalen
              rechtstreeks aan jou. De volledige tekst lees of download je
              hieronder.
            </p>
          </section>

          <section
            className="rounded-xl border border-[var(--border-strong)] bg-[var(--section-alt)] px-5 py-5"
            aria-label="Workshopgeversovereenkomst downloaden"
          >
            <h2 className="text-lg font-semibold">
              Workshopgeversovereenkomst Hobbysalon v1.0 (PDF)
            </h2>
            <p className="mt-2 text-muted-foreground">
              4 pagina's, met de artikelen 1 tot en met 11.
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
                <strong>Voor wie:</strong> ondernemingen die workshops of
                cursussen aanbieden — ook een kleine onderneming met een omzet
                onder €25.000 is welkom.
              </li>
              <li>
                <strong>Geen commissie:</strong> Hobbysalon rekent geen
                percentage op je inschrijvingsgeld. Je koopt enkel advertenties.
                De basisformule is €0 per maand; tot 1 december zijn 3 workshops
                gratis, daarna €9,99 per vermelding (excl. btw), 2 maanden
                zichtbaar.
              </li>
              <li>
                <strong>Betaling en inschrijving:</strong> deelnemers schrijven
                zich rechtstreeks bij jou in en betalen het inschrijvingsgeld
                rechtstreeks aan jou. Hobbysalon is niet betrokken bij de
                betaling.
              </li>
              <li>
                <strong>Annuleringsregels:</strong> jij stelt ze zelf op, per
                workshop. Je bent verplicht ze duidelijk op je workshoppagina te
                publiceren, vóór een deelnemer inschrijft.
              </li>
              <li>
                <strong>Veiligheid:</strong> de workshop is jouw activiteit. Jij
                staat in voor een veilig verloop en waarschuwt deelnemers vooraf
                bij risicovol gereedschap of materiaal.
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
                  href="/terms/makersmarkt"
                  className="font-semibold text-[var(--accent)] underline underline-offset-4"
                >
                  Makersmarktvoorwaarden
                </Link>{" "}
                — voor particuliere advertenties.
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
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold">Vragen</h2>
            <p className="mt-2 text-muted-foreground">
              Vragen over deze overeenkomst of over je workshopaanbod? Mail naar{" "}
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