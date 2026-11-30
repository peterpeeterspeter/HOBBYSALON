import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { buildPageMetadata } from "@/lib/seo";

const PDF_PATH = "/documenten/hobbysalon-algemene-voorwaarden-v1.1.pdf";
const PDF_FILENAME = "Hobbysalon algemene voorwaarden v1.1.pdf";

export const metadata: Metadata = buildPageMetadata({
  title: "Algemene voorwaarden",
  description:
    "De algemene voorwaarden van Hobbysalon voor bezoekers, kopers en gebruikers van hobbysalon.be. Versie 1.1.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <Container className="py-16 md:py-24">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-bold font-[family-name:var(--font-heading)] md:text-4xl">
          Algemene voorwaarden
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Voor bezoekers, kopers en gebruikers van hobbysalon.be · versie 1.1, 30
          november 2026
        </p>

        <div className="mt-10 space-y-8 text-[var(--foreground)]">
          <section>
            <p className="text-muted-foreground">
              Deze voorwaarden gelden voor het gebruik van hobbysalon.be,
              bijvoorbeeld bij bezoeken, een account maken, bestellen en inhoud
              plaatsen. De volledige tekst lees of download je hieronder.
            </p>
          </section>

          <section
            className="rounded-xl border border-[var(--border-strong)] bg-[var(--section-alt)] px-5 py-5"
            aria-label="Algemene voorwaarden downloaden"
          >
            <h2 className="text-lg font-semibold">
              Algemene voorwaarden Hobbysalon v1.1 (PDF)
            </h2>
            <p className="mt-2 text-muted-foreground">
              5 pagina&apos;s, met de artikelen 1 tot en met 19 en het
              modelformulier voor herroeping.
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
                <strong>Toepassing:</strong> deze voorwaarden gelden voor het
                gebruik van hobbysalon.be. Voor aanbieders gelden daarnaast hun
                specifieke afspraken, zoals de Verkopersovereenkomst.
              </li>
              <li>
                <strong>Kopen:</strong> je koop je bij de vermelde winkel.
                Hobbysalon verzorgt de platformdienst en vermeldt wie de
                aanbieder is.
              </li>
              <li>
                <strong>Herroeping:</strong> als consument kan je online
                doorgaans binnen 14 kalenderdagen zonder reden herroepen.
              </li>
              <li>
                <strong>Garantie:</strong> bij Belgisch recht geldt doorgaans
                twee jaar wettelijke garantie vanaf levering.
              </li>
            </ul>
            <p className="mt-3 text-sm text-muted-foreground">
              Deze samenvatting is informatief. Bij verschillen geldt de tekst in
              de PDF.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold">Voor aanbieders</h2>
            <p className="mt-2 text-muted-foreground">
              Verkoop je zelf via Hobbysalon? Dan gelden daarnaast de{" "}
              <Link
                href="/terms/verkopers"
                className="font-semibold text-[var(--accent)] underline underline-offset-4"
              >
                Verkopersovereenkomst Hobbysalon
              </Link>
              . Bij een verschil gaan die specifieke afspraken voor.
            </p>
            <p className="mt-2 text-muted-foreground">
              Bied je als particulier een eigen creatie of hobbymateriaal aan?
              Dan gelden de{" "}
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