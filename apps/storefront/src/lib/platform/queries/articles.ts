import { createPlatformClient } from "../client";
import type { Article } from "@/types/platform";

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  const supabase = createPlatformClient();
  const candidates = new Set([slug, decodeURIComponentSafe(slug), slug.normalize("NFC")]);

  for (const candidate of candidates) {
    const { data, error } = await supabase
      .from("articles")
      .select("*")
      .eq("slug", candidate)
      .eq("is_published", true)
      .limit(1)
      .maybeSingle();

    if (!error && data) return data as Article;
  }

  return null;
}

/**
 * Slugs of every published article. Used by `generateStaticParams` so the
 * article route is prerendered instead of being marked dynamic.
 */
export async function listPublishedArticleSlugs(): Promise<string[]> {
  const supabase = createPlatformClient();
  const { data, error } = await supabase
    .from("articles")
    .select("slug")
    .eq("is_published", true)
    .not("slug", "is", null);

  if (error || !data) return [];
  return (data as { slug: string | null }[])
    .map((row) => row.slug)
    .filter((slug): slug is string => Boolean(slug));
}

function decodeURIComponentSafe(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export async function listArticlesByDomain(domainId: string): Promise<Article[]> {
  const supabase = createPlatformClient();
  const { data: adData } = await supabase
    .from("article_domains")
    .select("article_id")
    .eq("domain_id", domainId);
  const linkedIds = new Set((adData ?? []).map((r) => r.article_id));

  const { data: directData, error: directError } = await supabase
    .from("articles")
    .select("*")
    .eq("domain_id", domainId)
    .eq("is_published", true)
    .eq("listing_scope", "hub");

  if (directError) return [];

  const directArticles = (directData ?? []) as Article[];
  const directIds = new Set(directArticles.map((a) => a.id));

  const allIds = new Set([...linkedIds, ...directIds]);
  if (allIds.size === 0) return directArticles;

  const idsToFetch = [...allIds].filter((id) => !directIds.has(id));
  if (idsToFetch.length === 0) return directArticles;

  const { data: linkedData, error: linkedError } = await supabase
    .from("articles")
    .select("*")
    .in("id", idsToFetch)
    .eq("is_published", true)
    .eq("listing_scope", "hub");

  if (linkedError) return directArticles;

  const linkedArticles = (linkedData ?? []) as Article[];
  const combined = [...directArticles];
  for (const a of linkedArticles) {
    if (!directIds.has(a.id)) combined.push(a);
  }
  return combined.sort((a, b) => {
    const aDate = a.published_at ?? a.created_at;
    const bDate = b.published_at ?? b.created_at;
    return new Date(bDate).getTime() - new Date(aDate).getTime();
  });
}

/** Slim related-rail lookup: never pulls body_markdown or unbounded hub catalogs. */
export async function listRecentHubArticlesByDomain(
  domainId: string,
  limit = 8
): Promise<Article[]> {
  const capped = Math.min(Math.max(limit, 1), 24);
  const supabase = createPlatformClient();
  const { data, error } = await supabase
    .from("articles")
    .select(
      "id,slug,title,excerpt,featured_image_url,published_at,created_at,is_published,article_type,domain_id,author_creator_id,reading_time_minutes,difficulty_level"
    )
    .eq("domain_id", domainId)
    .eq("is_published", true)
    .eq("listing_scope", "hub")
    .order("published_at", { ascending: false })
    .limit(capped);

  if (error) return [];
  return (data ?? []) as Article[];
}

export async function listArticlesByIds(ids: string[]): Promise<Article[]> {
  if (!ids.length) return [];

  const uniqueIds = [...new Set(ids)];
  const supabase = createPlatformClient();
  const { data, error } = await supabase
    .from("articles")
    .select("*")
    .in("id", uniqueIds)
    .eq("is_published", true);

  if (error || !data) return [];

  const byId = new Map((data as Article[]).map((article) => [article.id, article]));
  return uniqueIds
    .map((id) => byId.get(id))
    .filter((article): article is Article => !!article);
}

/** One public read for explicit editorial targets; retain the author's order. */
export async function listArticlesBySlugs(slugs: string[]): Promise<Article[]> {
  const uniqueSlugs = [...new Set(slugs)];
  if (!uniqueSlugs.length) return [];

  try {
    const supabase = createPlatformClient();
    const { data, error } = await supabase
      .from("articles")
      .select("*")
      .in("slug", uniqueSlugs)
      .eq("is_published", true);

    if (error || !data) return [];
    const bySlug = new Map((data as Article[]).map((article) => [article.slug, article]));
    return uniqueSlugs
      .map((slug) => bySlug.get(slug))
      .filter((article): article is Article => !!article && article.is_published === true);
  } catch {
    // Companion cards are optional: a failed read must not break approved graph
    // recommendations, the original body or the source-material information.
    return [];
  }
}

export async function listLatestArticles(limit = 8): Promise<Article[]> {
  const supabase = createPlatformClient();
  const { data, error } = await supabase
    .from("articles")
    .select("*")
    .eq("is_published", true)
    .eq("listing_scope", "hub")
    .order("published_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) return [];
  return (data ?? []) as Article[];
}

export async function listPublishedContentArticles(limit = 48): Promise<Article[]> {
  const supabase = createPlatformClient();
  const { data, error } = await supabase
    .from("articles")
    .select("*")
    .eq("is_published", true)
    .eq("listing_scope", "hub")
    .neq("article_type", "pattern")
    .order("published_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false })
    .limit(Math.max(1, Math.min(limit, 96)));

  if (error) return [];
  return (data ?? []) as Article[];
}

export async function listPublishedPatterns(limit = 48): Promise<Article[]> {
  const supabase = createPlatformClient();
  const { data, error } = await supabase
    .from("articles")
    .select("*")
    .eq("is_published", true)
    .eq("listing_scope", "hub")
    .eq("article_type", "pattern")
    .order("published_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false })
    .limit(Math.max(1, Math.min(limit, 96)));

  if (error) return [];
  return (data ?? []) as Article[];
}

export async function listFreeDutchCrochetPatternArticles(
  limit = 60
): Promise<Article[]> {
  const supabase = createPlatformClient();
  const { data, error } = await supabase
    .from("articles")
    .select("*")
    .eq("is_published", true)
    .eq("listing_scope", "hub")
    .eq("article_type", "pattern")
    .or("slug.like.gratis-haakpatronen-%,slug.like.ravelry-pattern-%")
    .order("published_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) return [];
  return (data ?? []) as Article[];
}

export async function listArticlesByAuthor(creatorId: string): Promise<Article[]> {
  const supabase = createPlatformClient();
  const { data, error } = await supabase
    .from("articles")
    .select("*")
    .eq("author_creator_id", creatorId)
    .eq("is_published", true)
    .order("published_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });

  if (error) return [];
  return (data ?? []) as Article[];
}

export type ArticleDomainLink = {
  article_id: string;
  domain_id: string;
};

/** Batched public SELECT of article↔domain links for hub enrichment. */
export async function listArticleDomainLinks(
  articleIds: string[]
): Promise<ArticleDomainLink[]> {
  if (!articleIds.length) return [];

  const uniqueIds = [...new Set(articleIds)];
  const supabase = createPlatformClient();
  const { data, error } = await supabase
    .from("article_domains")
    .select("article_id, domain_id")
    .in("article_id", uniqueIds);

  if (error || !data) return [];
  return data as ArticleDomainLink[];
}
