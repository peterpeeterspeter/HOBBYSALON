import { MedusaError } from '@medusajs/framework/utils'

type AccountEvent = { action: string; data: { account_id: string | null; reference_id: string } }

/** Bind a verified Stripe account event to exactly one local payout account.
 * Null: the Stripe account belongs to no payout account here, so there is
 * nothing to sync and a retry can never succeed. */
export function resolvePayoutWebhookAccount<E extends AccountEvent>(
  event: E, matches: readonly { id: string }[],
): { action: E['action']; data: { account_id: string } } | null {
  const fail = (message: string): never => {
    throw new MedusaError(MedusaError.Types.UNEXPECTED_STATE, message)
  }
  if (matches.length > 1) fail(`Several payout accounts use Stripe account ${event.data.reference_id}`)
  const account = matches[0]
  if (!account) {
    if (!event.data.account_id) return null
    // Metadata names an account but no row is bound to this Stripe id yet
    // (creation still committing) or at all: retry, never trust metadata alone.
    return fail(`Payout account ${event.data.account_id} is not bound to Stripe account ${event.data.reference_id}`)
  }
  if (event.data.account_id && event.data.account_id !== account.id) {
    fail(`Stripe account ${event.data.reference_id} metadata does not match its payout account`)
  }
  return { action: event.action, data: { account_id: account.id } }
}
