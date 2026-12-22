import assert from "node:assert/strict";
import test from "node:test";
import { SITE_SUFFIX_RE, buildPageMetadata, stripSiteSuffix } from "./seo";

/**
 * The root layout applies `template: "%s | Hobbysalon"` to every page title.
 * A title that already ends in the brand therefore rendered as
 * "… | Hobbysalon | Hobbysalon" in the SERP — the bug this pins down.
 */

test("stripSiteSuffix removes a trailing brand suffix", () => {
  assert.equal(
    stripSiteSuffix("Muis Fiep haken: gratis patroon | Hobbysalon"),
    "Muis Fiep haken: gratis patroon",
  );
});

test("stripSiteSuffix is case-insensitive and tolerates loose spacing", () => {
  assert.equal(stripSiteSuffix("Konijn haken  |  hobbysalon"), "Konijn haken");
});

test("stripSiteSuffix leaves a title without the suffix untouched", () => {
  assert.equal(
    stripSiteSuffix("Konijn haken: gratis patroon"),
    "Konijn haken: gratis patroon",
  );
});

test("stripSiteSuffix only strips the trailing occurrence", () => {
  assert.equal(
    stripSiteSuffix("Hobbysalon kiezen als startpunt | Hobbysalon"),
    "Hobbysalon kiezen als startpunt",
  );
});

test("stripSiteSuffix collapses an already doubled suffix", () => {
  assert.equal(
    stripSiteSuffix("Bella de koe haken | Hobbysalon | Hobbysalon"),
    "Bella de koe haken",
  );
});

test("SITE_SUFFIX_RE matches only a trailing suffix", () => {
  assert.equal(SITE_SUFFIX_RE.test("Titel | Hobbysalon"), true);
  assert.equal(SITE_SUFFIX_RE.test("Titel | Hobbysalon en meer"), false);
  assert.equal(SITE_SUFFIX_RE.test("Titel"), false);
});

test("buildPageMetadata returns a plain title so the layout adds the brand once", () => {
  const meta = buildPageMetadata({ title: "Konijn haken", path: "/artikel/konijn" });
  assert.equal(meta.title, "Konijn haken");
});

test("buildPageMetadata supports opting out of the template", () => {
  const meta = buildPageMetadata({
    title: "Konijn haken",
    path: "/artikel/konijn",
    absoluteTitle: true,
  });
  assert.deepEqual(meta.title, { absolute: "Konijn haken" });
});
