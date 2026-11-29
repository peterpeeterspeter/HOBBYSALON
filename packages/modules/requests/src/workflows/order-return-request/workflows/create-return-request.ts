import { Modules } from "@medusajs/framework/utils";
import {
  WorkflowResponse,
  WorkflowData,
  createHook,
  createWorkflow,
  transform,
} from "@medusajs/framework/workflows-sdk";
import { createRemoteLinkStep } from "@medusajs/medusa/core-flows";

import { CreateOrderReturnRequestDTO, OrderReturnRequestEvent, SELLER_MODULE, emitMultipleEventsStep } from "@mercurjs/framework";
import { ORDER_RETURN_MODULE } from "../../../modules/order-return-request";

import {
  createOrderReturnRequestStep,
  validateOrderReturnRequestStep,
} from "../steps";

type CreateOrderReturnRequestWorkflowInput = {
  data: CreateOrderReturnRequestDTO;
  seller_id: string;
};

export const createOrderReturnRequestWorkflow = createWorkflow(
  "create-order-return-request",
  function (input: WorkflowData<CreateOrderReturnRequestWorkflowInput>) {
    validateOrderReturnRequestStep(input.data);
    const request = createOrderReturnRequestStep(input.data);
    const requestId = transform({ request }, ({ request }) => request.id);

    createRemoteLinkStep([
      {
        [SELLER_MODULE]: {
          seller_id: input.seller_id,
        },
        [ORDER_RETURN_MODULE]: {
          order_return_request_id: requestId,
        },
      },
      {
        [ORDER_RETURN_MODULE]: {
          order_return_request_id: requestId,
        },
        [Modules.ORDER]: {
          order_id: input.data.order_id,
        },
      },
    ]);

    emitMultipleEventsStep([
      {
        name: OrderReturnRequestEvent.CREATED,
        data: {
          request_id: request.id,
          order_id: input.data.order_id,
          seller_id: input.seller_id,
          customer_id: input.data.customer_id,
        },
      },
    ]);

    const orderReturnRequestCreatedHook = createHook(
      "orderReturnRequestCreated",
      {
        requestId: request.id,
      }
    );

    return new WorkflowResponse(request, {
      hooks: [orderReturnRequestCreatedHook] as any[],
    });
  }
);
