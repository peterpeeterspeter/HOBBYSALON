import {
  WorkflowResponse,
  createWorkflow,
  transform,
} from '@medusajs/workflows-sdk'

import { UpdateSellerDTO } from '@mercurjs/framework'

import { recalculateOnboardingStep, updateSellerStep } from '../steps'

export const updateSellerWorkflow = createWorkflow(
  'update-seller',
  function (input: UpdateSellerDTO) {
    const seller = updateSellerStep(input)

    const sellerId = transform({ input }, ({ input }) => input.id)

    recalculateOnboardingStep(sellerId)

    return new WorkflowResponse(seller)
  }
)
