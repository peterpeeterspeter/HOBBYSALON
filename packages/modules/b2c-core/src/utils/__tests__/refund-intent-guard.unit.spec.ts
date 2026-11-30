const queries: string[] = []
let splitRows: unknown[] = []

jest.mock('../commerce-cart-lock', () => ({
  assertCommerceFinancialLock: () => undefined,
  commerceFinancialLockQuery: async (sql: string) => {
    queries.push(sql)
    if (sql.includes('FROM payment_collection pc')) {
      return { rows: [{ cart_id: 'cart_1', scope_id: 'pay_col_1', currency_code: 'eur' }], rowCount: 1 }
    }
    if (sql.includes('FROM refund_settlement') || sql.includes('FROM commerce_refund_dispatch')) return { rows: [], rowCount: 0 }
    if (sql.includes('FROM split_order_payment')) return { rows: splitRows, rowCount: splitRows.length }
    if (sql.includes('SELECT r.id AS refund_id')) {
      return { rows: [{ refund_id: 'ref_1', payment_id: 'pay_1', scope_id: 'pay_col_1', cart_id: 'cart_1',
        provider_id: 'pp_card_stripe-connect', provider_payment_id: 'pi_1', amount: '1', currency_code: 'eur' }], rowCount: 1 }
    }
    if (sql.includes('INSERT INTO commerce_refund_dispatch')) {
      return { rows: [{ operation_id: 'ref_1', refund_id: 'ref_1', payment_id: 'pay_1', scope_id: 'pay_col_1',
        provider_id: 'pp_card_stripe-connect', provider_payment_id: 'pi_1', amount: '1', currency_code: 'eur',
        idempotency_key: 'ref_1', state: 'started' }], rowCount: 1 }
    }
    throw new Error(`unexpected query: ${sql}`)
  },
}))

import { prepareCommerceRefundDispatch, withCommerceRefundDispatchContext } from '../commerce-refund-quarantine'

const dispatch = { refund_id: 'ref_1', payment_id: 'pay_1', scope_id: 'pay_col_1',
  provider_id: 'pp_card_stripe-connect', provider_payment_id: 'pi_1', amount: 1, currency_code: 'eur' }

describe('native refund without settlement intent', () => {
  beforeEach(() => { queries.length = 0 })

  it('is refused for a marketplace (split) payment, before any dispatch row', async () => {
    splitRows = [{ id: 'sp_ord_pay_1' }]
    await expect(withCommerceRefundDispatchContext(() => prepareCommerceRefundDispatch(dispatch)))
      .rejects.toThrow('Commerce refund quarantine')
    expect(queries.some(q => q.includes('INSERT INTO commerce_refund_dispatch'))).toBe(false)
  })

  it('is still allowed for a non-marketplace payment', async () => {
    splitRows = []
    await expect(withCommerceRefundDispatchContext(() => prepareCommerceRefundDispatch(dispatch))).resolves.toBeUndefined()
    expect(queries.some(q => q.includes('INSERT INTO commerce_refund_dispatch'))).toBe(true)
  })
})
