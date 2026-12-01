import "server-only";

import { getAuthUser } from "@/lib/auth/session";
import {
  WITHDRAWAL_NOTE_MIN_LENGTH,
  defaultWithdrawalLineItems,
  friendlyWithdrawalError,
  orderSetBelongsToEmail,
  orderSetEmail,
  type WithdrawalOrderSet,
} from "@/lib/commerce/medusa/order-withdrawal-rules";

/**
 * Online withdrawal (herroeping) — consumer-facing declaration for distance
 * purchases, required by the Algemene voorwaarden Hobbysalon (art. 7,
 * herroepingsrecht) and EU/BE consumer law.
 *
 * The declaration is stored as an order return request so it reuses the tested
 * requests module and surfaces in the vendor panel for the seller to review.
 *
 * The storefront never holds a Medusa customer session: it authenticates to the
 * backend with the admin token, so ownership is verified here first (the same
 * Supabase session + email match the order pages already use). Only after that
 * check does the server call the backend on the buyer's behalf.
 */

function getBackendUrl(): string {
  return (
    process.env.MEDUSA_BACKEND_URL ??
    process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL ??
    "http://localhost:9000"
  ).replace(/\/$/, "");
}

function getAdminToken(): string | null {
  return (
    process.env.MEDUSA_ADMIN_API_TOKEN?.trim() ||
    process.env.MEDUSA_ADMIN_TOKEN?.trim() ||
    null
  );
}

// Medusa secret API keys use Basic authentication; user JWTs use Bearer.
function adminAuthorization(token: string): string {
  return token.startsWith("sk_")
    ? `Basic ${Buffer.from(`${token}:`).toString("base64")}`
    : `Bearer ${token}`;
}

export type WithdrawalLineItem = {
  line_item_id: string;
  quantity: number;
};

export type WithdrawalResult =
  | { ok: true; requestId: string; declaredAt: string }
  | { ok: false; error: string };

type AdminOrderSetForWithdrawal = WithdrawalOrderSet;

async function fetchOrderSet(
  id: string
): Promise<AdminOrderSetForWithdrawal | null> {
  const token = getAdminToken();
  if (!token) return null;

  const response = await fetch(
    `${getBackendUrl()}/admin/order-sets/${encodeURIComponent(id)}`,
    {
      headers: {
        Authorization: adminAuthorization(token),
        "Content-Type": "application/json",
      },
      cache: "no-store",
    }
  );

  if (!response.ok) return null;
  const payload = (await response.json()) as {
    order_set?: AdminOrderSetForWithdrawal;
  };
  return payload.order_set ?? null;
}

/**
 * Register a withdrawal declaration for an order set owned by the auth user.
 *
 * @param orderSetId  the buyer's order set id (from /account/orders)
 * @param orderId     the specific seller order to withdraw
 * @param customerNote free-text declaration / reason from the buyer
 */
export async function submitOrderWithdrawal(input: {
  orderSetId: string;
  orderId: string;
  customerNote: string;
  lineItems?: WithdrawalLineItem[];
}): Promise<WithdrawalResult> {
  const user = await getAuthUser();
  const email = user?.email;

  if (!email?.trim()) {
    return { ok: false, error: "Log opnieuw in om je herroeping te registreren." };
  }

  // Reason is legally optional; keep a short note only when the buyer typed one.
  const note = input.customerNote.trim();
  if (note.length > 0 && note.length < WITHDRAWAL_NOTE_MIN_LENGTH) {
    return {
      ok: false,
      error: `Als je een toelichting geeft, gebruik minstens ${WITHDRAWAL_NOTE_MIN_LENGTH} tekens — of laat het veld leeg.`,
    };
  }

  const set = await fetchOrderSet(input.orderSetId);
  if (!set || !orderSetBelongsToEmail(set, email)) {
    return { ok: false, error: "Deze bestelling hoort niet bij je account." };
  }

  const order = set.orders?.find((o) => o.id === input.orderId);
  if (!order) {
    return { ok: false, error: "Deze deelbestelling is niet gevonden." };
  }

  const customerId = set.customer_id?.trim();
  if (!customerId) {
    return {
      ok: false,
      error:
        "Je herroeping kon niet worden geregistreerd (klantgegevens ontbreken). Neem contact op met support.",
    };
  }

  // Default to withdrawing every line in the order at full quantity.
  const lineItems =
    input.lineItems && input.lineItems.length > 0
      ? input.lineItems
      : defaultWithdrawalLineItems(order.items);

  if (lineItems.length === 0) {
    return { ok: false, error: "Deze bestelling bevat geen artikelen om te herroepen." };
  }

  const token = getAdminToken();
  if (!token) {
    return {
      ok: false,
      error:
        "Herroepen is tijdelijk niet beschikbaar. Probeer het later opnieuw of mail support.",
    };
  }

  const declaredAt = new Date().toISOString();
  const declarationNote = [
    "Online herroeping geregistreerd via hobbysalon.be.",
    `Tijdstip: ${declaredAt}`,
    ...(note ? ["", note] : []),
  ].join("\n");

  const response = await fetch(`${getBackendUrl()}/admin/return-request`, {
    method: "POST",
    headers: {
      Authorization: adminAuthorization(token),
      "Content-Type": "application/json",
    },
    cache: "no-store",
    body: JSON.stringify({
      order_id: order.id,
      customer_id: customerId,
      customer_note: declarationNote,
      line_items: lineItems,
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    const friendly = friendlyWithdrawalError(response.status, body);
    if (friendly) return { ok: false, error: friendly };

    console.error("Withdrawal request failed", response.status, body);
    return {
      ok: false,
      error:
        "Je herroeping kon niet worden geregistreerd. Probeer het opnieuw of mail support.",
    };
  }

  const payload = (await response.json()) as {
    order_return_request?: { id?: string };
  };
  const requestId = payload.order_return_request?.id;
  if (!requestId) {
    return {
      ok: false,
      error: "Onverwacht antwoord van de server. Neem contact op met support.",
    };
  }

  return { ok: true, requestId, declaredAt };
}

/** Re-exported so the UI reads its deadline rule from one place. */
export { orderSetEmail };