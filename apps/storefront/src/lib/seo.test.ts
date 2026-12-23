import assert from "node:assert/strict";
import test from "node:test";
import { formatArticleDisplayTitle } from "./content/article-display";
import { buildPageMetadata } from "./seo";

/**
 * The root layout applies `template: "%s | Hobbysalon"` to every page title.
 * A title that already ends in the brand rendered as
 * "… | Hobbysalon | Hobbysalon" in the SERP.
 *
 * The first fix for that shipped a worse bug (PR #129, caught on the live site):
 * the article route stripped the stored suffix AND set absoluteTitle. Stripping
 * already removes the duplicate, so opting out of the template as well left the
 * title with no brand at all —
 *   <title>Muis Fiep haken: gratis Nederlands patroon</title>
 * Both directions are pinned here so neither can regress unnoticed.
 */

const layoutTemplate = (title: string) => `${title} | Hobbysalon`;

/** What the article route passes to buildPageMetadata. */
const routeTitle = (stored: string) => formatArticleDisplayTitle(stored);

test("article titles resolve to exactly one brand suffix", () => {
  const cases = [
    "Muis Fiep haken: gratis Nederlands patroon | Hobbysalon",
    "Muis Fiep haken: gratis Nederlands patroon",
    "Bella de koe haken | Hobbysalon | Hobbysalon",
    "Beginnen met boetseren - Hobbysalon",
  ];

  for (const stored of cases) {
    const rendered = layoutTemplate(routeTitle(stored));
    const brandCount = rendered.match(/Hobbysalon/g)?.length ?? 0;
    assert.equal(
      brandCount,
      1,
      `expected exactly one brand for "${stored}", got "${rendered}"`,
    );
    assert.ok(rendered.endsWith(" | Hobbysalon"), `missing trailing brand: "${rendered}"`);
  }
});

test("absoluteTitle drops the brand — the route must never pass it", () => {
  // The exact bug that shipped: strip + absoluteTitle = zero brand.
  const meta = buildPageMetadata({
    title: routeTitle("Muis Fiep haken | Hobbysalon"),
    path: "/artikel/muis-fiep",
    absoluteTitle: true,
  });
  const rendered = (meta.title as { absolute: string }).absolute;
  assert.equal(rendered, "Muis Fiep haken");
  assert.ok(
    !rendered.includes("Hobbysalon"),
    "absoluteTitle skipped the template, so the brand is gone — do not pass it",
  );
});

test("buildPageMetadata returns a plain title so the layout adds the brand once", () => {
  const meta = buildPageMetadata({ title: "Konijn haken", path: "/artikel/konijn" });
  assert.equal(meta.title, "Konijn haken");
});

test("buildPageMetadata still supports absoluteTitle for pages that own their title", () => {
  const meta = buildPageMetadata({
    title: "Konijn haken",
    path: "/artikel/konijn",
    absoluteTitle: true,
  });
  assert.deepEqual(meta.title, { absolute: "Konijn haken" });
});
