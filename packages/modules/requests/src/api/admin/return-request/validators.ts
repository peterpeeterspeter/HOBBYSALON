import { z } from 'zod'

/**
 * @schema AdminCreateOrderReturnRequest
 * title: "Create Order Return Request (admin)"
 * description: "Admin-authenticated creation of an order return request on behalf of a customer (e.g. an online withdrawal declaration from the storefront)."
 * x-resourceId: AdminCreateOrderReturnRequest
 * type: object
 * required:
 *   - order_id
 *   - customer_id
 *   - customer_note
 *   - line_items
 * properties:
 *   order_id:
 *     type: string
 *     description: ID of the order the request belongs to.
 *   customer_id:
 *     type: string
 *     description: ID of the customer the request is created for.
 *   customer_note:
 *     type: string
 *     description: Note from the customer, e.g. the withdrawal declaration text.
 *   shipping_option_id:
 *     type: string
 *     description: ID of the shipping option.
 *   line_items:
 *     type: array
 *     description: Array of items to return.
 *     items:
 *       type: object
 *       required:
 *         - line_item_id
 *         - quantity
 *       properties:
 *         line_item_id:
 *           type: string
 *         quantity:
 *           type: number
 *         reason_id:
 *           type: string
 *           description: ID of the reason for return.
 */
export type AdminCreateOrderReturnRequestType = z.infer<
  typeof AdminCreateOrderReturnRequest
>
export const AdminCreateOrderReturnRequest = z
  .object({
    order_id: z.string().min(1),
    customer_id: z.string().min(1),
    customer_note: z.string().min(1),
    shipping_option_id: z.string().optional(),
    line_items: z
      .array(
        z.object({
          line_item_id: z.string().min(1),
          quantity: z.number().int().positive(),
          reason_id: z.string().optional()
        })
      )
      .min(1)
  })
  .strict()

export type AdminGetOrderReturnRequestParamsType = z.infer<
  typeof AdminGetOrderReturnRequestParams
>
export const AdminGetOrderReturnRequestParams = z.object({
  fields: z.string().optional(),
  limit: z.coerce.number().int().positive().optional(),
  offset: z.coerce.number().int().nonnegative().optional()
})