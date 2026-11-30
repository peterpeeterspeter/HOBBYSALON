import { resolvePayoutWebhookAccount } from '../payout-webhook-resolution'

const event = (account_id: string | null) =>
  ({ action: 'account_authorized', data: { account_id, reference_id: 'acct_1' } })

describe('resolvePayoutWebhookAccount', () => {
  it('resolves by Stripe id when metadata is missing (Accounts v2 first update)', () => {
    expect(resolvePayoutWebhookAccount(event(null), [{ id: 'pacc_1' }]))
      .toEqual({ action: 'account_authorized', data: { account_id: 'pacc_1' } })
  })
  it('accepts matching metadata', () => {
    expect(resolvePayoutWebhookAccount(event('pacc_1'), [{ id: 'pacc_1' }])?.data.account_id).toBe('pacc_1')
  })
  it('ignores a Stripe account that belongs to no payout account here', () => {
    expect(resolvePayoutWebhookAccount(event(null), [])).toBeNull()
  })
  it('retries when metadata names an account that is not bound yet', () => {
    expect(() => resolvePayoutWebhookAccount(event('pacc_1'), [])).toThrow('not bound')
  })
  it('rejects metadata that points to another payout account', () => {
    expect(() => resolvePayoutWebhookAccount(event('pacc_2'), [{ id: 'pacc_1' }])).toThrow('does not match')
  })
  it('rejects an ambiguous Stripe id', () => {
    expect(() => resolvePayoutWebhookAccount(event(null), [{ id: 'a' }, { id: 'b' }])).toThrow('Several')
  })
})
