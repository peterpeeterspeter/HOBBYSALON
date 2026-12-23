import { notFound } from "next/navigation";
import Link from "next/link";
import { Clock, Calendar } from "lucide-react";
import { getArticlePageData } from "@/lib/services/article-page";
import { getArticleBySlug } from "@/lib/platform/queries/articles";
import {
  ProductCard,
} from "@/components/cards";
import { FavoriteToggleButton } from "@/components/shared/FavoriteToggleButton";
import { StartSavedProjectButton } from "@/components/profile/StartSavedProjectButton";
import { JsonLd } from "@/components/seo/JsonLd";
import { MarkdownContent } from "@/components/content/markdown-content";
import { toVideoEmbedUrl } from "@/lib/content/article-visibility";
import { DifficultyBadge } from "@/components/content/DifficultyBadge";
import { PrintArticleButton } from "@/components/content/PrintArticleButton";
import { CommunityGallery } from "@/components/content/CommunityGallery";
import { GridLayout } from "@/components/layout/grid-layout";
import { getAuthUser } from "@/lib/auth/session";
import { isPrintableArticleType } from "@/lib/content/printable-article";
import { isFavorite } from "@/lib/platform/queries/favorites";
import { absoluteUrl, buildPageMetadata } from "@/lib/seo";
import { formatArticleDisplayTitle } from "@/lib/content/article-display";
import {
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildHowToSchema,
} from "@/lib/schema";
import { buildArticleBreadcrumbTrail } from "@/lib/content/article-breadcrumb";
import { splitArticleBodyForFeaturedImage } from "@/lib/content/article-mid-image";
import { getDomainById } from "@/lib/platform/queries/domains";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type Props = { params: Promise<{ slug: string }> };

const ARTICLE_TYPE_LABELS: Record<string, string> = {
  tutorial: "Tutorial",
  guide: "Gids",
  inspiration: "Inspiratie",
  interview: "Interview",
  pattern: "Patroon",
};

const dateFmt = new Intl.DateTimeFormat("nl-NL", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

const shopPriceFmt = new Intl.NumberFormat("nl-BE", {
  style: "currency",
  currency: "EUR",
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  // Metadata only needs the article row; avoid the full related/materials pipeline.
  const article = await getArticleBySlug(slug);
  if (!article) return { title: "Niet gevonden" };
  const title = article.seo_title ?? article.title;
  return buildPageMetadata({
    // Always hand over an un-suffixed title: the root layout's
    // "%s | Hobbysalon" template adds the brand exactly once. Stripping a
    // stored suffix is therefore sufficient — pairing it with absoluteTitle
    // would skip the template too and leave the title with no brand at all.
    title: formatArticleDisplayTitle(title),
    description: article.seo_description ?? article.excerpt ?? undefined,
    path: `/artikel/${article.slug}`,
    image: article.featured_image_url,
    type: "article",
  });
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const data = await getArticlePageData(slug);
  if (!data.article) notFound();

  const {
    article,
    author,
    sourceMaterials,
    sourceMaterialOffers,
    requiredMaterials,
    requiredTools,
    optionalMaterials,
    relatedProducts,
    nextSteps,
    relatedArticles,
    relatedWorkshops,
    relatedCreators,
    relatedEvents,
    communityProjects,
    galleryImages = [],
  } = data;
  const videoEmbedUrl = toVideoEmbedUrl(article.video_url);

  const offersBySourceKey = new Map(sourceMaterialOffers.map(material => [material.key, material.offers]));
  const hasSourceOffers = sourceMaterialOffers.some(material => material.offers.length > 0);
  const domain = article.domain_id ? await getDomainById(article.domain_id) : null;
  const breadcrumbTrail = buildArticleBreadcrumbTrail(article, domain);

  const user = await getAuthUser();
  const articleIsFavorite = user
    ? await isFavorite(user.id, "article", article.id)
    : false;

  const typeLabel = ARTICLE_TYPE_LABELS[article.article_type] ?? article.article_type;
  const bodyHalves = splitArticleBodyForFeaturedImage(
    article.body_markdown,
    article.featured_image_url
  );
  const publishDate = article.published_at ?? article.created_at;
  const isPrintable = isPrintableArticleType(article.article_type);

  const articleJsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.excerpt ?? undefined,
    image: article.featured_image_url
      ? [absoluteUrl(article.featured_image_url)]
      : undefined,
    datePublished: publishDate,
    dateModified: article.updated_at,
    author: author
      ? { "@type": "Person", name: author.display_name }
      : { "@type": "Organization", name: "Hobbysalon" },
    publisher: {
      "@type": "Organization",
      name: "Hobbysalon",
      url: absoluteUrl("/"),
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": absoluteUrl(`/artikel/${article.slug}`),
    },
  };

  const breadcrumbJsonLd = buildBreadcrumbSchema(
    breadcrumbTrail
      .filter((item): item is { name: string; path: string } => Boolean(item.path))
      .map((item) => ({ name: item.name, path: item.path }))
  );

  // Collect all schemas — BlogPosting always, Breadcrumb always, FAQ/HowTo when available
  const allSchemas: Record<string, unknown>[] = [articleJsonLd, breadcrumbJsonLd];

  if (article.body_markdown) {
    const faqSchema = buildFaqSchema(article.body_markdown);
    if (faqSchema) allSchemas.push(faqSchema);

    const howToSchema = buildHowToSchema(
      article.body_markdown,
      article.title,
      article.featured_image_url
    );
    if (howToSchema) allSchemas.push(howToSchema);
  }

  return (
    <div className={isPrintable ? "printable-article-page" : undefined}>
      <JsonLd data={articleJsonLd} />

      {/* Hero */}
      <div className="article-print-hero relative h-[320px] overflow-hidden sm:h-[400px] lg:h-[460px]">
        {article.featured_image_url ? (
          <img
            src={article.featured_image_url}
            alt={article.title}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-[var(--color-amber-500)] to-[var(--color-amber-700)]" />
        )}
        <div className="article-print-hero-overlay absolute inset-0 bg-gradient-to-t from-[var(--foreground)]/92 via-[var(--foreground)]/45 to-[var(--foreground)]/15" />
        <div className="article-print-hero-content absolute inset-x-0 bottom-0">
          <div className="mx-auto max-w-3xl px-4 pb-8 sm:pb-9">
            <p className="mb-2 text-sm font-semibold text-white/80">
              {typeLabel}
            </p>
            <h1 className="font-[family-name:var(--font-heading)] text-2xl font-bold leading-tight tracking-[-0.03em] text-white sm:text-3xl lg:text-[2.25rem]">
              {article.title}
            </h1>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-3xl px-4 py-8">
        {/* Meta bar */}
        <div className="mb-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-[var(--border)] pb-5">
          {author && (
            <Link
              href={`/creator/${author.slug}`}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--foreground)] hover:text-[var(--accent)]"
            >
              {author.avatar_url ? (
                <img
                  src={author.avatar_url}
                  alt=""
                  className="h-8 w-8 rounded-full object-cover"
                  loading="lazy"
                />
              ) : (
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--accent)]/15 font-[family-name:var(--font-heading)] font-bold text-[var(--accent)]">
                  {author.display_name.charAt(0)}
                </span>
              )}
              {author.display_name}
            </Link>
          )}
          <span className="inline-flex items-center gap-1.5 text-sm text-[var(--muted)]">
            <Calendar size={14} aria-hidden />
            {dateFmt.format(new Date(publishDate))}
          </span>
          {article.reading_time_minutes && (
            <span className="inline-flex items-center gap-1.5 text-sm text-[var(--muted)]">
              <Clock size={14} aria-hidden />
              {article.reading_time_minutes} min lezen
            </span>
          )}
          <DifficultyBadge difficulty={article.difficulty_level} />
          <div className="article-print-interactions ml-auto flex items-center gap-2">
            {isPrintable && <PrintArticleButton />}
            <FavoriteToggleButton
              entityType="article"
              entityId={article.id}
              isFavorited={articleIsFavorite}
              nextPath={`/artikel/${article.slug}`}
            />
          </div>
        </div>

        {/* Excerpt */}
        {article.excerpt && (
          <p className="mb-8 text-[18px] font-medium leading-relaxed text-[var(--muted)]">
            {article.excerpt}
          </p>
        )}

        <section className="article-print-interactions mb-8 rounded-xl border border-[var(--accent)]/30 bg-[var(--section-highlight)] p-5" aria-labelledby="maakroute-heading">
          <p className="text-sm font-semibold text-[var(--accent)]">Van inspiratie naar maken</p>
          <h2 id="maakroute-heading" className="mt-1 text-2xl font-semibold text-[var(--foreground)]">
            {articleIsFavorite ? "Klaar om te beginnen?" : "Leuk gevonden? Bewaar het."}
          </h2>
          <p className="mt-2 max-w-2xl text-base leading-relaxed text-[var(--muted)]">
            {articleIsFavorite
              ? "Maak er een project van. Je krijgt een stappenlijst om af te vinken, ziet welke materialen je nodig hebt, en kunt notities bijhouden."
              : "Zet dit artikel bij je bewaarde ideeën. Later start je er een project van: stappen afvinken, materialen bijhouden en notities toevoegen."}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            {articleIsFavorite ? (
              <StartSavedProjectButton entityType="article" entityId={article.id} />
            ) : (
              <FavoriteToggleButton
                entityType="article"
                entityId={article.id}
                isFavorited={false}
                nextPath={`/artikel/${article.slug}`}
                saveLabel="Bewaar dit artikel"
                className="inline-flex min-h-11 items-center justify-center rounded-md bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-foreground)] transition-colors hover:bg-[var(--accent-hover)] active:translate-y-px"
              />
            )}
            <Link href="/favorites" className="text-sm font-semibold text-[var(--accent)] underline underline-offset-4">
              Naar mijn bewaarde ideeën
            </Link>
          </div>
        </section>

        {/* Body */}
        {article.body_markdown ? (
          bodyHalves && article.featured_image_url ? (
            <div className="prose-article text-[17px]">
              <MarkdownContent markdown={bodyHalves.before} />
              <figure className="my-8 overflow-hidden rounded-2xl bg-[var(--section-alt)]">
                <img
                  src={article.featured_image_url}
                  alt=""
                  className="aspect-[4/3] w-full object-cover sm:aspect-[16/10]"
                  loading="lazy"
                />
              </figure>
              <MarkdownContent markdown={bodyHalves.after} />
            </div>
          ) : (
            <MarkdownContent
              markdown={article.body_markdown}
              className="prose-article text-[17px]"
            />
          )
        ) : null}

        {videoEmbedUrl ? (
          <section aria-label="Video" className="mt-10">
            <div className="aspect-video overflow-hidden rounded-2xl bg-[var(--section-alt)]">
              <iframe
                src={videoEmbedUrl}
                title={`Video bij ${article.title}`}
                className="h-full w-full"
                loading="lazy"
                allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
          </section>
        ) : null}

        {galleryImages.length > 0 ? (
          <section aria-labelledby="article-gallery-heading" className="mt-10">
            <h2
              id="article-gallery-heading"
              className="font-[family-name:var(--font-heading)] text-xl font-bold text-[var(--foreground)]"
            >
              Foto&apos;s
            </h2>
            <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
              {galleryImages.map((url, index) => (
                <li key={url}>
                  <a href={url} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-xl">
                    <img
                      src={url}
                      alt={`${article.title}, foto ${index + 1}`}
                      className="aspect-square w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                      loading="lazy"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {/* Source materials, separate from linked commerce requirements */}
        {sourceMaterials.length > 0 && (
          <section
            aria-labelledby="source-materials-heading"
            className="mt-10 rounded-xl border border-[var(--border)] bg-[var(--section-alt)] p-5 sm:p-6"
          >
            <h2 id="source-materials-heading" className="font-[family-name:var(--font-heading)] text-xl font-bold text-[var(--foreground)]">
              Wat heb je nodig?
            </h2>
            <p className="mt-2 text-base leading-relaxed text-[var(--muted)]">
              {hasSourceOffers
                ? "Deze lijst komt uit het artikel. Bij sommige items zie je een paar voorstellen uit onze winkels — ter inspiratie, niet als vaste keuze. "
                : "Deze lijst komt uit het artikel. "}
              Kijk altijd nog even in het originele patroon of de hoeveelheden, dikte en maten kloppen. Prijzen kunnen ondertussen veranderd zijn.
            </p>
            <ul className="mt-4 list-disc space-y-3 pl-5 text-[17px] leading-relaxed text-[var(--foreground)]">
              {sourceMaterials.map((material) => (
                <li key={material.key} data-material-key={material.key}>
                  <span>{material.title}</span>
                  {(offersBySourceKey.get(material.key) ?? []).map((offer) => (
                    <div key={`${offer.requirementLabel}:${offer.productId}:${offer.variantId}`} className="mt-3 rounded-lg border border-[var(--border)] bg-[var(--background)] p-4">
                      <p className="text-base font-semibold">Een optie uit de winkel</p>
                      <Link href={offer.href} className="mt-1 block text-[17px] font-semibold text-[var(--accent)] underline underline-offset-4">
                        {offer.productTitle} — {offer.variantTitle}
                      </Link>
                      <p className="mt-1 text-base">
                        {offer.price
                          ? `Prijs in de winkel: ${shopPriceFmt.format(offer.price.amount / 100)}`
                          : "Prijs niet bekend — open het product voor de actuele prijs."}
                      </p>
                    </div>
                  ))}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Breadcrumb trail — hub + hobby from synced article metadata */}
        <nav
          aria-label="Breadcrumb"
          className="article-print-breadcrumb mt-10 border-t border-[var(--border)] pt-5 text-sm text-[var(--muted)]"
        >
          <ol className="flex flex-wrap items-center gap-2">
            {breadcrumbTrail.map((item, index) => {
              const isLast = index === breadcrumbTrail.length - 1;
              return (
                <li key={`${item.name}-${index}`} className="flex items-center gap-2">
                  {index > 0 ? <span aria-hidden>/</span> : null}
                  {item.path && !isLast ? (
                    <Link href={item.path} className="hover:text-[var(--foreground)]">
                      {item.name}
                    </Link>
                  ) : (
                    <span className={isLast ? "text-[var(--foreground)]" : undefined}>
                      {item.name}
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      </div>

      {/* Graph sections */}
      {(requiredMaterials.length > 0 ||
        requiredTools.length > 0 ||
        optionalMaterials.length > 0 ||
        relatedProducts.length > 0 ||
        nextSteps.length > 0 ||
        relatedArticles.length > 0 ||
        relatedWorkshops.length > 0 ||
        relatedCreators.length > 0 ||
        relatedEvents.length > 0 ||
        communityProjects.length > 0) && (
        <div className="article-print-recommendations mx-auto max-w-6xl px-4 pb-12">
          <CommunityGallery projects={communityProjects} />
          {requiredMaterials.length > 0 && (
            <GraphSection title="Dit heb je nodig" seeAllHref="/materials">
              <GridLayout cols={4} gap="md">
                {requiredMaterials.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </GridLayout>
            </GraphSection>
          )}

          {requiredTools.length > 0 && (
            <GraphSection title="Benodigd gereedschap" seeAllHref="/materials">
              <GridLayout cols={4} gap="md">
                {requiredTools.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </GridLayout>
            </GraphSection>
          )}

          {optionalMaterials.length > 0 && (
            <GraphSection title="Handig om erbij te hebben" seeAllHref="/materials">
              <GridLayout cols={4} gap="md">
                {optionalMaterials.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </GridLayout>
            </GraphSection>
          )}

          {nextSteps.length > 0 && (
            <GraphSection title="Ga verder met deze stap">
              <EditorialArticleStrip articles={nextSteps} />
            </GraphSection>
          )}

          {relatedArticles.length > 0 && (
            <GraphSection title="Meer over dit onderwerp" seeAllHref="/artikelen">
              <EditorialArticleStrip articles={relatedArticles} />
            </GraphSection>
          )}

          {relatedWorkshops.length > 0 && (
            <GraphSection title="Leer dit in een workshop" seeAllHref="/workshops">
              <EditorialWorkshopStrip workshops={relatedWorkshops} />
            </GraphSection>
          )}

          {relatedProducts.length > 0 && (
            <GraphSection title="Past bij dit project" seeAllHref="/materials">
              <GridLayout cols={4} gap="md">
                {relatedProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </GridLayout>
            </GraphSection>
          )}

          {relatedCreators.length > 0 && (
            <GraphSection title="Van deze makers" seeAllHref="/creators">
              <div className="-mx-1 flex gap-4 overflow-x-auto px-1 pb-2 [scrollbar-width:thin]">
                {relatedCreators.map((c) => (
                  <Link
                    key={c.id}
                    href={`/creator/${c.slug}`}
                    className="group w-36 shrink-0 sm:w-40"
                  >
                    <div className="relative aspect-[3/4] overflow-hidden rounded-[1.25rem] bg-[var(--section-alt)]">
                      {c.avatar_url ? (
                        <img
                          src={c.avatar_url}
                          alt=""
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
                          loading="lazy"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center font-[family-name:var(--font-heading)] text-3xl font-bold text-[var(--muted)]/40">
                          {c.display_name.charAt(0)}
                        </div>
                      )}
                    </div>
                    <p className="mt-2 font-[family-name:var(--font-heading)] text-[15px] font-bold text-[var(--foreground)] line-clamp-2">
                      {c.display_name}
                    </p>
                  </Link>
                ))}
              </div>
            </GraphSection>
          )}

          {relatedEvents.length > 0 && (
            <GraphSection title="Ontdek het in het echt" seeAllHref="/agenda">
              <ul className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
                {relatedEvents.map((e) => (
                  <li key={e.id}>
                    <Link
                      href={`/agenda/${e.slug}`}
                      className="group flex items-start gap-4 py-4 transition-colors hover:bg-[var(--section-highlight)]/80 sm:px-2"
                    >
                      {e.featured_image_url ? (
                        <div className="hidden h-16 w-20 shrink-0 overflow-hidden rounded-[0.75rem] bg-[var(--section-alt)] sm:block">
                          <img
                            src={e.featured_image_url}
                            alt=""
                            className="h-full w-full object-cover"
                            loading="lazy"
                          />
                        </div>
                      ) : null}
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-[var(--muted)]">
                          {e.city?.trim() || e.location_name?.trim() || "Locatie volgt"}
                        </p>
                        <h3 className="mt-1 font-[family-name:var(--font-heading)] text-lg font-bold text-[var(--foreground)] line-clamp-2 group-hover:text-[var(--accent-hover)]">
                          {e.title}
                        </h3>
                      </div>
                      <span className="shrink-0 text-[15px] font-bold text-[var(--accent)]">
                        Bekijk
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </GraphSection>
          )}
        </div>
      )}
    </div>
  );
}

function GraphSection({
  title,
  subtitle,
  seeAllHref,
  children,
}: {
  title: string;
  subtitle?: string;
  seeAllHref?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-12">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-[family-name:var(--font-heading)] text-xl font-bold text-[var(--foreground)]">
            {title}
          </h2>
          {subtitle ? (
            <p className="mt-1 text-[15px] text-[var(--muted)]">{subtitle}</p>
          ) : null}
        </div>
        {seeAllHref ? (
          <Link
            href={seeAllHref}
            className="shrink-0 text-sm font-semibold text-[var(--accent)] hover:underline"
          >
            Bekijk alles
          </Link>
        ) : null}
      </div>
      {children}
    </section>
  );
}

function EditorialArticleStrip({
  articles,
}: {
  articles: Array<{
    id: string;
    slug: string;
    title: string;
    excerpt?: string | null;
    featured_image_url?: string | null;
    article_type?: string;
  }>;
}) {
  return (
    <ul className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
      {articles.map((article) => (
        <li key={article.id}>
          <Link
            href={`/artikel/${article.slug}`}
            className="group flex items-start gap-4 py-4 transition-colors hover:bg-[var(--section-highlight)]/80 sm:px-2"
          >
            {article.featured_image_url ? (
              <div className="hidden h-16 w-20 shrink-0 overflow-hidden rounded-[0.75rem] bg-[var(--section-alt)] sm:block">
                <img
                  src={article.featured_image_url}
                  alt=""
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </div>
            ) : null}
            <div className="min-w-0 flex-1">
              <h3 className="font-[family-name:var(--font-heading)] text-lg font-bold text-[var(--foreground)] line-clamp-2 group-hover:text-[var(--accent-hover)]">
                {article.title}
              </h3>
              {article.excerpt ? (
                <p className="mt-1 text-sm text-[var(--muted)] line-clamp-2">
                  {article.excerpt}
                </p>
              ) : null}
            </div>
            <span className="shrink-0 text-[15px] font-bold text-[var(--accent)]">
              Lees
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function EditorialWorkshopStrip({
  workshops,
}: {
  workshops: Array<{
    id: string;
    slug: string;
    title: string;
    city?: string | null;
    location_name?: string | null;
    featured_image_url?: string | null;
  }>;
}) {
  return (
    <ul className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
      {workshops.map((w) => (
        <li key={w.id}>
          <Link
            href={`/workshop/${w.slug}`}
            className="group flex items-start gap-4 py-4 transition-colors hover:bg-[var(--section-highlight)]/80 sm:px-2"
          >
            {w.featured_image_url ? (
              <div className="hidden h-16 w-20 shrink-0 overflow-hidden rounded-[0.75rem] bg-[var(--section-alt)] sm:block">
                <img
                  src={w.featured_image_url}
                  alt=""
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </div>
            ) : null}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[var(--muted)]">
                {w.city?.trim() || w.location_name?.trim() || "Workshop"}
              </p>
              <h3 className="mt-1 font-[family-name:var(--font-heading)] text-lg font-bold text-[var(--foreground)] line-clamp-2 group-hover:text-[var(--accent-hover)]">
                {w.title}
              </h3>
            </div>
            <span className="shrink-0 text-[15px] font-bold text-[var(--accent)]">
              Bekijk
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
