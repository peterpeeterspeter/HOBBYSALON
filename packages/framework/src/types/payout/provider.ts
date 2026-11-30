import Stripe from 'stripe'

import { BigNumberInput } from '@medusajs/framework/types'

import { PayoutWebhookAction } from './events'

export type ProcessPayoutInput = {
  amount: BigNumberInput
  currency: string
  account_reference_id: string
  transaction_id: string
  source_transaction: string
}

export type ReversePayoutInput = {
  transfer_id: string
  amount: BigNumberInput
  currency: string
  idempotency_key: string
}

export type ProcessPayoutResponse = {
  data: Record<string, unknown>
}

export type CreatePayoutAccountInput = {
  context: Record<string, unknown>
  account_id: string
}

export type CreatePayoutAccountResponse = {
  data: Record<string, unknown>
  id: string
}

export type PayoutWebhookActionPayload = {
  data: Record<string, unknown>
  rawData: string | Buffer
  headers: Record<string, unknown>
}

export type PayoutWebhookActionAndDataResponse = {
  action: PayoutWebhookAction
  data: {
    account_id: string
  }
}

/** Provider-level result: account_id is null when the Stripe account carries
 * no metadata.account_id. The module service then resolves it by reference_id. */
export type PayoutWebhookAccountEvent = {
  action: PayoutWebhookAction
  data: {
    account_id: string | null
    reference_id: string
  }
}

export type InitializeOnboardingResponse = {
  data: Record<string, unknown>
}

export type ChargeProcessingFee = {
  /** Stripe balance_transaction.fee in the charge currency's minor units. */
  fee_minor: number
  currency: string
}

export interface IPayoutProvider {
  createPayout(input: ProcessPayoutInput): Promise<ProcessPayoutResponse>
  createPayoutAccount(
    input: CreatePayoutAccountInput
  ): Promise<CreatePayoutAccountResponse>
  reversePayout(input: ReversePayoutInput): Promise<Stripe.TransferReversal>
  /**
   * Stripe processing fee for a captured charge (balance_transaction.fee).
   * Required before seller transfers so marketplace fees can be withheld.
   */
  retrieveChargeProcessingFee(chargeId: string): Promise<ChargeProcessingFee>
  /**
   * Initialize the onboarding process for a payout account.
   */
  initializeOnboarding(
    accountId: string,
    context: Record<string, unknown>
  ): Promise<InitializeOnboardingResponse>
  getAccount(accountId: string): Promise<Stripe.Account>
  /**
   * Whether the connected account can receive marketplace transfers.
   * Prefer Accounts v2 recipient capability when available.
   */
  isRecipientTransfersActive(
    account: Stripe.Account | Record<string, unknown>
  ): boolean
  /** Null means: a verified event this platform ignores (other mode, other type). */
  getWebhookActionAndData(
    payload: PayoutWebhookActionPayload
  ): Promise<PayoutWebhookAccountEvent | null>
}
