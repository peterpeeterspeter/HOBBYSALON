import { MedusaRequest, MedusaResponse } from '@medusajs/framework'
import { ContainerRegistrationKeys } from '@medusajs/framework/utils'

import { SELLER_ORDER_LINK } from '@mercurjs/framework'

import { createOrderReturnRequestWorkflow } from '../../../workflows/order-return-request/workflows'
import { adminReturnOrderRequestConfig } from './query-config'
import { AdminCreateOrderReturnRequestType } from './validators'

/**
 * @oas [post] /admin/return-request
 * operationId: "AdminCreateOrderReturnRequest"
 * summary: "Create an order return request (admin)"
 * description: "Creates a return request on behalf of a customer. Used by the storefront to register an online withdrawal declaration after it has verified the buyer owns the order. The request then surfaces in the vendor panel for the seller to review."
 * x-authenticated: true
 * requestBody:
 *   content:
 *     application/json:
 *       schema:
 *         $ref: "#/components/schemas/AdminCreateOrderReturnRequest"
 * responses:
 *   "200":
 *     description: Created
 *     content:
 *       application/json:
 *         schema:
 *           type: object
 *           properties:
 *             order_return_request:
 *               $ref: "#/components/schemas/OrderReturnRequest"
 * tags:
 *   - Admin Return Request
 * security:
 *   - api_token: []
 *   - cookie_auth: []
 */
export async function POST(
  req: MedusaRequest<AdminCreateOrderReturnRequestType>,
  res: MedusaResponse
): Promise<void> {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)

  const {
    data: [resource]
  } = await query.graph({
    entity: SELLER_ORDER_LINK,
    fields: ['seller_id'],
    filters: {
      order_id: req.validatedBody.order_id
    }
  })

  if (!resource?.seller_id) {
    res.status(400).json({
      type: 'invalid_data',
      message: 'Order is not linked to a seller'
    })
    return
  }

  const { result: order_return_request } =
    await createOrderReturnRequestWorkflow.run({
      container: req.scope,
      input: {
        data: req.validatedBody,
        seller_id: resource.seller_id
      }
    })

  const {
    data: [created]
  } = await query.graph({
    entity: 'order_return_request',
    fields: adminReturnOrderRequestConfig.retrieve.defaults,
    filters: { id: order_return_request.id }
  })

  res.json({ order_return_request: created ?? order_return_request })
}