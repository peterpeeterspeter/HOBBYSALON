/**
 * Pure helpers for the online withdrawal (herroeping) feature.
 *
 * Kept free of server-only imports so the rules that matter legally — the
 * 14-day window, ownership matching and line-item defaulting — can be tested
 * directly.
 */

export const WITHDRAWAL_WINDOW_DAYS = 14;
export const WITHDRAWAL_NOTE_MIN_LENGTH = 10;

const DAY_MS = 24 * 60 * 60 * 1000;

export type WithdrawalOrderSet = {
  id: string;
  customer_id?: string | null;
  customer?: { email?: string | null } | null;
  cart?: { email?: string | null } | null;
  orders?: Array<{
    id: string;
    email?: string | null;
    items?: Array<{ id: string; quantity?: number }>;
  }>;
};

/** The email the order was placed with, normalised; null when none is stored. */
export function orderSetEmail(set: WithdrawalOrderSet): string | null {
  const raw =
    set.customer?.email ?? set.cart?.email ?? set.orders?.[0]?.email ?? null;
  return raw?.trim().toLowerCase() || null;
}

/** True when the order set belongs to the given (normalised) email. */
export function orderSetBelongsToEmail(
  set: WithdrawalOrderSet,
  email: string | null | undefined
): boolean {
  const target = email?.trim().toLowerCase();
  if (!target) return false;
  const owner = orderSetEmail(set);
  return owner !== null && owner === target;
}

/** Last calendar day the buyer may withdraw, inclusive. Null without a date. */
export function withdrawalDeadline(orderDate?: string | null): Date | null {
  if (!orderDate) return null;
  const start = new Date(orderDate);
  if (Number.isNaN(start.getTime())) return null;
  return new Date(start.getTime() + WITHDRAWAL_WINDOW_DAYS * DAY_MS);
}

/** True once the withdrawal window has closed (declaration no longer valid). */
export function isPastWithdrawalDeadline(
  orderDate: string | null | undefined,
  now: number = Date.now()
): boolean {
  const deadline = withdrawalDeadline(orderDate);
  return deadline ? now > deadline.getTime() : false;
}

/**
 * The default set of line items to withdraw: every line of the order at its
 * full quantity. Returns [] when the order has no items.
 */
export function defaultWithdrawalLineItems(
  items: Array<{ id: string; quantity?: number }> | undefined
): Array<{ line_item_id: string; quantity: number }> {
  return (items ?? []).map((item) => ({
    line_item_id: item.id,
    quantity: Math.max(1, item.quantity ?? 1),
  }));
}

/**
 * Maps the backend's "one return request per order" rejection to a friendly
 * Dutch message so a repeat withdrawal never looks like a server crash.
 */
export function friendlyWithdrawalError(
  status: number,
  body: string
): string | null {
  if (status === 400 && /already exists/i.test(body)) {
    return "Voor deze bestelling is al een herroeping of retour geregistreerd.";
  }
  if (status === 400 && /invalid reason/i.test(body)) {
    return "Je herroeping kon niet worden verwerkt door een technische fout. Probeer het opnieuw of mail support.";
  }
  if (status === 400 && /not linked to a seller/i.test(body)) {
    return "Deze bestelling kan online niet worden herroepen. Mail support met je ordernummer.";
  }
  return null;
}