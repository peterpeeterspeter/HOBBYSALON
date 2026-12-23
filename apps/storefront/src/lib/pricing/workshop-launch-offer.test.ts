import assert from "node:assert/strict";
import test from "node:test";
// @ts-expect-error Node's TypeScript test runner requires the extension.
import { WORKSHOP_FREE_LISTING_CAP, WORKSHOP_LAUNCH_COPY, WORKSHOP_LAUNCH_ENDS_AT, WORKSHOP_LISTING_FEE_CENTS, WORKSHOP_PAID_VISIBILITY_MONTHS, canGrantWorkshopLaunchFreeSlot, isWorkshopLaunchWindowOpen, isWorkshopListingPubliclyVisible, paidWorkshopListingExpiresAt, workshopNeedsListingPayment, workshopSaveFlashMessage } from "./workshop-launch-offer.ts";

test("launch window is open before 1 December 2026 Brussels", () => {
  assert.equal(isWorkshopLaunchWindowOpen(new Date("2026-11-30T23:59:59+01:00")), true);
  assert.equal(isWorkshopLaunchWindowOpen(new Date("2026-12-01T00:00:00+01:00")), false);
  // 00:00 UTC on 1 Dec is already after Brussels midnight (23:00 UTC previous day).
  assert.equal(isWorkshopLaunchWindowOpen(new Date("2026-12-01T00:00:00+00:00")), false);
});

test("free slots only during launch and under the cap of 3", () => {
  const during = new Date("2026-11-15T12:00:00+01:00");
  const after = new Date("2026-12-02T12:00:00+01:00");
  assert.equal(canGrantWorkshopLaunchFreeSlot(0, during), true);
  assert.equal(canGrantWorkshopLaunchFreeSlot(2, during), true);
  assert.equal(canGrantWorkshopLaunchFreeSlot(3, during), false);
  assert.equal(canGrantWorkshopLaunchFreeSlot(0, after), false);
  assert.equal(WORKSHOP_FREE_LISTING_CAP, 3);
});

test("paid listing expires after two months", () => {
  const from = new Date("2026-10-15T10:00:00.000Z");
  const expires = paidWorkshopListingExpiresAt(from);
  assert.equal(WORKSHOP_PAID_VISIBILITY_MONTHS, 2);
  assert.equal(WORKSHOP_LISTING_FEE_CENTS, 999);
  assert.equal(expires.toISOString(), "2026-12-15T10:00:00.000Z");
});

test("public visibility rules for launch_free, paid, unpaid", () => {
  const now = new Date("2026-12-01T12:00:00.000Z");
  assert.equal(
    isWorkshopListingPubliclyVisible({
      is_active: true,
      listing_fee_status: "launch_free",
      listing_expires_at: null,
      now,
    }),
    true
  );
  assert.equal(
    isWorkshopListingPubliclyVisible({
      is_active: true,
      listing_fee_status: "paid",
      listing_expires_at: "2027-01-01T00:00:00.000Z",
      now,
    }),
    true
  );
  assert.equal(
    isWorkshopListingPubliclyVisible({
      is_active: true,
      listing_fee_status: "paid",
      listing_expires_at: "2026-10-01T00:00:00.000Z",
      now,
    }),
    false
  );
  assert.equal(
    isWorkshopListingPubliclyVisible({
      is_active: true,
      listing_fee_status: "unpaid",
      listing_expires_at: null,
      now,
    }),
    false
  );
  assert.equal(
    isWorkshopListingPubliclyVisible({
      is_active: false,
      listing_fee_status: "launch_free",
      listing_expires_at: null,
      now,
    }),
    false
  );
});

test("launch end constant matches plan cutoff", () => {
  assert.equal(WORKSHOP_LAUNCH_ENDS_AT.toISOString(), "2026-11-30T23:00:00.000Z");
});

test("saving with payment required keeps the workshop and asks to pay", () => {
  assert.equal(
    workshopSaveFlashMessage({ created: true, isActive: false, needsPayment: true }),
    WORKSHOP_LAUNCH_COPY.needPaymentMessage
  );
  assert.equal(
    workshopSaveFlashMessage({ created: false, isActive: false, needsPayment: true }),
    WORKSHOP_LAUNCH_COPY.needPaymentMessage
  );
  assert.match(WORKSHOP_LAUNCH_COPY.needPaymentMessage, /bewaard als concept/);
  assert.doesNotMatch(WORKSHOP_LAUNCH_COPY.needPaymentMessage, /gratis lanceringsslots/);
  assert.equal(
    workshopSaveFlashMessage({ created: true, isActive: false }),
    "Workshop opgeslagen als concept."
  );
  assert.equal(
    workshopSaveFlashMessage({ created: true, isActive: true }),
    "Workshop aangemaakt."
  );
});

test("unpaid listings need payment after launch or when free slots are gone", () => {
  const now = new Date("2026-12-23T10:00:00.000Z");
  assert.equal(
    workshopNeedsListingPayment({
      listing_fee_status: "unpaid",
      listing_expires_at: null,
      canGrantFree: false,
      now,
    }),
    true
  );
  assert.equal(
    workshopNeedsListingPayment({
      listing_fee_status: "unpaid",
      listing_expires_at: null,
      canGrantFree: true,
      now: new Date("2026-11-15T12:00:00+01:00"),
    }),
    false
  );
  assert.equal(
    workshopNeedsListingPayment({
      listing_fee_status: "launch_free",
      listing_expires_at: null,
      canGrantFree: false,
      now,
    }),
    false
  );
  assert.equal(
    workshopNeedsListingPayment({
      listing_fee_status: "paid",
      listing_expires_at: "2027-02-01T00:00:00.000Z",
      canGrantFree: false,
      now,
    }),
    false
  );
});
