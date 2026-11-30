import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import test from 'node:test'
import vm from 'node:vm'

const root = new URL('../../packages/modules/b2c-core/src/', import.meta.url)
function load(path, names, bindings = {}) {
  const code = readFileSync(new URL(path, root), 'utf8')
    .replace(/^import[\s\S]*?from ['"][^'"]+['"];?\s*$/gm, '')
    .replace(/^export /gm, '')
  return vm.runInNewContext(
    stripTypeScriptTypes(`${code};({${names}})`, { mode: 'strip' }),
    bindings
  )
}

const money = load('utils/refund-money.ts', 'refundMoney,remainingSellerEntitlement,roundRefundRatio')
const {
  allocateSellerPaymentFeeShare,
  readSellerPaymentFeeMajor,
  SELLER_PAYMENT_FEE_DATA_KEY,
} = load('utils/payment-fee.ts', 'allocateSellerPaymentFeeShare,readSellerPaymentFeeMajor,SELLER_PAYMENT_FEE_DATA_KEY', money)
const { allocateRefundAndReversal } = load(
  'utils/refund-allocation.ts',
  'allocateRefundAndReversal',
  money
)

test('fee share is proportional with half-up minor rounding', () => {
  assert.equal(allocateSellerPaymentFeeShare(90n, 1000n, 3000n), 30n)
  assert.equal(allocateSellerPaymentFeeShare(1n, 1n, 2n), 1n)
  assert.equal(allocateSellerPaymentFeeShare(0n, 1000n, 1000n), 0n)
})

test('invalid fee allocation inputs are rejected', () => {
  assert.throws(() => allocateSellerPaymentFeeShare(-1n, 1n, 1n))
  assert.throws(() => allocateSellerPaymentFeeShare(2n, 1n, 1n))
  assert.throws(() => allocateSellerPaymentFeeShare(1n, 2n, 1n))
})

test('stored seller fee reads legacy-missing as zero and rejects garbage', () => {
  assert.equal(readSellerPaymentFeeMajor(null), 0)
  assert.equal(readSellerPaymentFeeMajor({}), 0)
  assert.equal(readSellerPaymentFeeMajor({ [SELLER_PAYMENT_FEE_DATA_KEY]: 0.42 }), 0.42)
  assert.throws(() => readSellerPaymentFeeMajor({ [SELLER_PAYMENT_FEE_DATA_KEY]: -1 }))
  assert.throws(() => readSellerPaymentFeeMajor({ [SELLER_PAYMENT_FEE_DATA_KEY]: '0.42' }))
})

test('refund reversal uses frozen payment fee as platform retention', () => {
  // Capture 100, commission 10, fee 2, transferred 88, refund 50 → reverse 44
  const result = allocateRefundAndReversal({
    capturedAmount: 100,
    alreadyRefundedAmount: 0,
    transferredAmount: 88,
    alreadyReversedAmount: 0,
    commissionAmount: 10,
    paymentFeeAmount: 2,
    requestedCustomerRefund: 50,
  })
  assert.equal(result.customerRefund, 50)
  assert.equal(result.sellerReversal, 44)
  assert.equal(
    money.remainingSellerEntitlement(10000n, 1200n, 5000n),
    4400n
  )
})

test('legacy payouts without payment fee keep prior reversal math', () => {
  const result = allocateRefundAndReversal({
    capturedAmount: 100,
    alreadyRefundedAmount: 0,
    transferredAmount: 90,
    alreadyReversedAmount: 0,
    commissionAmount: 10,
    requestedCustomerRefund: 50,
  })
  assert.equal(result.sellerReversal, 45)
})
