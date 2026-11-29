import {
  validateAndTransformBody,
  validateAndTransformQuery
} from '@medusajs/framework'
import { MiddlewareRoute } from '@medusajs/medusa'

import { adminReturnOrderRequestConfig } from './query-config'
import {
  AdminCreateOrderReturnRequest,
  AdminGetOrderReturnRequestParams
} from './validators'

export const returnRequestMiddlewares: MiddlewareRoute[] = [
  {
    method: ['POST'],
    matcher: '/admin/return-request',
    middlewares: [
      validateAndTransformBody(AdminCreateOrderReturnRequest),
      validateAndTransformQuery(
        AdminGetOrderReturnRequestParams,
        adminReturnOrderRequestConfig.retrieve
      )
    ]
  }
]