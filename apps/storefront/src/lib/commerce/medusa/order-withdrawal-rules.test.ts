import { describe, it } from "node:test";
import assert from "node:assert/strict";

import {
  WITHDRAWAL_WINDOW_DAYS,
  defaultWithdrawalLineItems,
  friendlyWithdrawalError,
  isPastWithdrawalDeadline,
  orderSetBelongsToEmail,
  orderSetEmail,
  withdrawalDeadline,
} from "./order-withdrawal-rules";

const DAY_MS = 24 * 60 * 60 * 1000;

describe("orderSetEmail", () => {
  it("prefers the customer email and lowercases it", () => {
    const set = {
      id: "os_1",
      customer: { email: "Buyer@Example.COM" },
      cart: { email: "other@example.com" },
    };
    assert.equal(orderSetEmail(set), "buyer@example.com");
  });

  it("falls back to cart then order email", () => {
    assert.equal(
      orderSetEmail({ id: "os_1", cart: { email: "Cart@X.be" } }),
      "cart@x.be"
    );
    assert.equal(
      orderSetEmail({ id: "os_1", orders: [{ id: "o_1", email: "o@x.be" }] }),
      "o@x.be"
    );
  });

  it("returns null when no email is stored", () => {
    assert.equal(orderSetEmail({ id: "os_1" }), null);
  });
});

describe("orderSetBelongsToEmail", () => {
  const set = { id: "os_1", customer: { email: "Buyer@Example.com" } };

  it("matches the owner ignoring case and whitespace", () => {
    assert.equal(orderSetBelongsToEmail(set, "  buyer@example.com "), true);
  });

  it("rejects a different email", () => {
    assert.equal(orderSetBelongsToEmail(set, "someone@else.com"), false);
  });

  it("rejects empty or missing email", () => {
    assert.equal(orderSetBelongsToEmail(set, ""), false);
    assert.equal(orderSetBelongsToEmail(set, null), false);
  });
});

describe("withdrawalDeadline", () => {
  it("adds 14 days to the order date", () => {
    const deadline = withdrawalDeadline("2026-11-01T10:00:00.000Z");
    assert.equal(deadline?.toISOString(), "2026-11-15T10:00:00.000Z");
  });

  it("returns null without a usable date", () => {
    assert.equal(withdrawalDeadline(null), null);
    assert.equal(withdrawalDeadline(undefined), null);
    assert.equal(withdrawalDeadline("not-a-date"), null);
  });
});

describe("isPastWithdrawalDeadline", () => {
  const orderDate = "2026-11-01T00:00:00.000Z";
  const deadline = new Date(orderDate).getTime() + WITHDRAWAL_WINDOW_DAYS * DAY_MS;

  it("is false on the last day of the window", () => {
    assert.equal(isPastWithdrawalDeadline(orderDate, deadline - 1), false);
  });

  it("is true once the window has closed", () => {
    assert.equal(isPastWithdrawalDeadline(orderDate, deadline + 1), true);
  });

  it("is never past when there is no order date", () => {
    assert.equal(isPastWithdrawalDeadline(null, Date.now()), false);
  });
});

describe("defaultWithdrawalLineItems", () => {
  it("withdraws every line at full quantity", () => {
    assert.deepEqual(
      defaultWithdrawalLineItems([
        { id: "li_1", quantity: 3 },
        { id: "li_2", quantity: 1 },
      ]),
      [
        { line_item_id: "li_1", quantity: 3 },
        { line_item_id: "li_2", quantity: 1 },
      ]
    );
  });

  it("defaults a missing quantity to 1", () => {
    assert.deepEqual(defaultWithdrawalLineItems([{ id: "li_1" }]), [
      { line_item_id: "li_1", quantity: 1 },
    ]);
  });

  it("returns an empty list when there are no items", () => {
    assert.deepEqual(defaultWithdrawalLineItems(undefined), []);
    assert.deepEqual(defaultWithdrawalLineItems([]), []);
  });
});

describe("friendlyWithdrawalError", () => {
  it("maps the duplicate-request rejection to a Dutch message", () => {
    const message = friendlyWithdrawalError(
      400,
      'Return request for order "order_1" already exists.'
    );
    assert.match(message ?? "", /al een herroeping of retour/);
  });

  it("maps Invalid reason to a Dutch retry message", () => {
    const message = friendlyWithdrawalError(
      400,
      '{"type":"invalid_data","message":"Invalid reason"}'
    );
    assert.match(message ?? "", /technische fout/);
  });

  it("returns null for unrelated errors", () => {
    assert.equal(friendlyWithdrawalError(500, "boom"), null);
    assert.equal(friendlyWithdrawalError(400, "invalid payload"), null);
  });
});