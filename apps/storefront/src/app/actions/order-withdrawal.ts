"use server";

import { revalidatePath } from "next/cache";

import {
  submitOrderWithdrawal,
  type WithdrawalLineItem,
} from "@/lib/commerce/medusa/order-withdrawal";

export type WithdrawOrderResult =
  | { ok: true; requestId: string; declaredAt: string }
  | { ok: false; error: string };

/**
 * Register an online withdrawal (herroeping) for one seller order.
 *
 * Ownership is verified inside submitOrderWithdrawal against the authenticated
 * Supabase user; this action only forwards the declaration and revalidates the
 * order page so the new status is reflected.
 */
export async function withdrawOrderAction(input: {
  orderSetId: string;
  orderId: string;
  customerNote: string;
  lineItems?: WithdrawalLineItem[];
}): Promise<WithdrawOrderResult> {
  const result = await submitOrderWithdrawal(input);

  if (result.ok) {
    revalidatePath(`/account/orders/${input.orderSetId}`);
  }

  return result;
}