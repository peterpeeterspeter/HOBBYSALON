import { roundRefundRatio } from './refund-money'

/** Persisted on local `payout.data` (not a Stripe transfer field). */
export const SELLER_PAYMENT_FEE_DATA_KEY = 'hobbysalon_seller_payment_fee' as const

/**
 * Allocate one seller's share of a PaymentIntent / charge Stripe fee.
 * Uses the same half-up minor-unit rounding as refund entitlement shares.
 */
export function allocateSellerPaymentFeeShare(
  totalFeeMinor: bigint,
  sellerCapturedMinor: bigint,
  totalCapturedMinor: bigint
): bigint {
  if (totalFeeMinor < 0n || sellerCapturedMinor < 0n || totalCapturedMinor <= 0n) {
    throw new Error('Invalid payment fee allocation')
  }
  if (sellerCapturedMinor > totalCapturedMinor) {
    throw new Error('Seller capture exceeds collection')
  }
  if (totalFeeMinor > totalCapturedMinor) {
    throw new Error('Payment fee exceeds capture')
  }
  if (totalFeeMinor === 0n || sellerCapturedMinor === 0n) return 0n
  return roundRefundRatio(totalFeeMinor * sellerCapturedMinor, totalCapturedMinor)
}

/** Read a frozen seller fee from payout.data; missing/legacy → 0. */
export function readSellerPaymentFeeMajor(data: unknown): number {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return 0
  const value = (data as Record<string, unknown>)[SELLER_PAYMENT_FEE_DATA_KEY]
  if (value == null) return 0
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    throw new Error('Invalid stored seller payment fee')
  }
  return value
}
