export const adminReturnOrderRequestFields = [
  'id',
  'order_id',
  'customer_id',
  'customer_note',
  'status',
  'line_items.*',
  'created_at',
  'updated_at'
]

export const adminReturnOrderRequestConfig = {
  retrieve: {
    defaults: adminReturnOrderRequestFields,
    isList: false
  }
}