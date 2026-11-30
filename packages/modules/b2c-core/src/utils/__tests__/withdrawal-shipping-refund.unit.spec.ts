import { allocateOrderRefund, withdrawalShippingRefund, type OrderRefundSnapshot } from '../order-refund-plan'

const input = { operation_id: 'return:req_1', order_id: 'order_1', scope_id: 'pay_col_1', fingerprint: 'f' }

function order(payout?: { amount: number }): OrderRefundSnapshot {
  return {
    id: 'order_1', currency_code: 'eur',
    items: [{ id: 'item_a', quantity: 2, total: 20 }, { id: 'item_b', quantity: 1, total: 70 }],
    shipping_methods: [{ id: 'sm_1', total: 10 }],
    split_order_payment: { id: 'sop_1', payment_collection_id: 'pay_col_1', currency_code: 'eur',
      captured_amount: 100, refunded_amount: 0 },
    payouts: payout ? [{ id: 'po_1', amount: payout.amount, currency_code: 'eur', data: {}, reversals: [] }] : [],
  }
}
const all = [{ line_item_id: 'item_a', quantity: 2 }, { line_item_id: 'item_b', quantity: 1 }]
const commission = [{ item_line_id: 'item_a', value: 2 }, { item_line_id: 'item_b', value: 7 }]
const plan = (o: OrderRefundSnapshot, lines: typeof all) => allocateOrderRefund(o,
  { kind: 'return', order_id: 'order_1', operation_id: 'req_1', return_lines: lines }, input, commission)

describe('withdrawalShippingRefund', () => {
  it('refunds shipping when every line is returned at full quantity', () => {
    expect(withdrawalShippingRefund(order(), all, 'eur')).toBe(10)
  })
  it('refunds no shipping on a partial quantity', () => {
    expect(withdrawalShippingRefund(order(), [{ line_item_id: 'item_a', quantity: 1 }, all[1]], 'eur')).toBe(0)
  })
  it('refunds no shipping when a line is missing', () => {
    expect(withdrawalShippingRefund(order(), [all[1]], 'eur')).toBe(0)
  })
  it('sums several shipping methods in minor units', () => {
    const o = { ...order(), shipping_methods: [{ id: 'a', total: 0.1 }, { id: 'b', total: 0.2 }] }
    expect(withdrawalShippingRefund(o, all, 'eur')).toBe(0.3)
  })
  it('fails closed on a missing shipping total', () => {
    const o = { ...order(), shipping_methods: [{ id: 'a' }] }
    expect(() => withdrawalShippingRefund(o, all, 'eur')).toThrow('Missing financial amount')
  })
})

describe('allocateOrderRefund with withdrawal shipping', () => {
  it('full return before payout refunds merchandise and shipping', () => {
    expect(plan(order(), all)).toMatchObject({ customerRefund: 100, sellerReversal: 0 })
  })
  it('partial return refunds merchandise only', () => {
    expect(plan(order(), [all[1]])).toMatchObject({ customerRefund: 70, sellerReversal: 0 })
  })
  it('full return after payout reverses the full seller transfer, shipping included', () => {
    // captured 100 - commission 9 = 91 transferred; the seller pays back all of it.
    expect(plan(order({ amount: 91 }), all)).toMatchObject({ customerRefund: 100, sellerReversal: 91 })
  })
})
