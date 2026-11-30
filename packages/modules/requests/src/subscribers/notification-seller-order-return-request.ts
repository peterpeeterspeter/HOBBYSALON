import { SubscriberArgs, SubscriberConfig } from '@medusajs/framework'
import { Modules } from '@medusajs/framework/utils'

import { OrderReturnRequestEvent } from '@mercurjs/framework'

/**
 * Notifies the seller when a customer registers a return / withdrawal request.
 *
 * Listens on the bus event emitted by createOrderReturnRequestWorkflow. This is
 * what surfaces the request in the seller's feed (vendor panel) without the
 * seller having to poll. Mirrors notification-seller-new-order.ts.
 */
export default async function sellerOrderReturnRequestHandler({
  event,
  container
}: SubscriberArgs<{
  request_id: string
  order_id: string
  seller_id: string
  customer_id: string
}>) {
  const notificationService = container.resolve(Modules.NOTIFICATION)

  const { request_id, order_id, seller_id } = event.data

  try {
    if (!seller_id) {
      console.error('Missing seller for return request:', request_id)
      return
    }

    await notificationService.createNotifications([
      {
        to: seller_id,
        channel: 'seller_feed',
        template: 'seller_order_return_request',
        data: {
          request_id,
          order_id
        }
      }
    ])
  } catch (error) {
    console.error(
      `Error processing seller notification for return request ${request_id}:`,
      error
    )
  }
}

export const config: SubscriberConfig = {
  event: OrderReturnRequestEvent.CREATED,
  context: {
    subscriberId: 'seller-order-return-request-handler'
  }
}