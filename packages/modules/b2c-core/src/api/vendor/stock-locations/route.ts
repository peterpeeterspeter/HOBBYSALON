import {
  AuthenticatedMedusaRequest,
  MedusaContainer,
  MedusaResponse,
} from "@medusajs/framework";
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils";
import {
  createInventoryLevelsWorkflow,
  createStockLocationsWorkflow,
} from "@medusajs/medusa/core-flows";

import { IntermediateEvents } from "@mercurjs/framework";
import { SELLER_MODULE } from "../../../modules/seller";

import sellerInventoryItemLink from "../../../links/seller-inventory-item";
import sellerStockLocationLink from "../../../links/seller-stock-location";
import { fetchSellerByAuthActorId } from "../../../shared/infra/http/utils";
import { recalculateOnboardingWorkflow } from "../../../workflows/seller/workflows";
import { VendorCreateStockLocationType } from "./validators";

/**
 * Products created before the seller had a stock location never got
 * inventory levels. Seed empty levels at the new location so the vendor
 * panel stock editor can set quantities immediately.
 */
async function seedInventoryLevelsForSellerLocation(
  container: MedusaContainer,
  sellerId: string,
  locationId: string
) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  const { data: sellerInventoryItems } = await query.graph({
    entity: sellerInventoryItemLink.entryPoint,
    fields: ["inventory_item_id"],
    filters: { seller_id: sellerId },
  })

  const inventoryItemIds = [
    ...new Set(
      (sellerInventoryItems ?? [])
        .map((row: { inventory_item_id?: string }) => row.inventory_item_id)
        .filter((id): id is string => typeof id === "string" && id.length > 0)
    ),
  ]

  if (!inventoryItemIds.length) {
    return
  }

  const { data: existingLevels } = await query.graph({
    entity: "inventory_level",
    fields: ["id", "inventory_item_id"],
    filters: {
      inventory_item_id: inventoryItemIds,
      location_id: locationId,
    },
  })

  const existingItemIds = new Set(
    (existingLevels ?? [])
      .map((level: { inventory_item_id?: string }) => level.inventory_item_id)
      .filter((id): id is string => typeof id === "string" && id.length > 0)
  )

  const missingLevels = inventoryItemIds
    .filter((id) => !existingItemIds.has(id))
    .map((inventory_item_id) => ({
      inventory_item_id,
      location_id: locationId,
      stocked_quantity: 0,
    }))

  if (!missingLevels.length) {
    return
  }

  await createInventoryLevelsWorkflow(container).run({
    input: {
      inventory_levels: missingLevels,
    },
  })
}

/**
 * @oas [post] /vendor/stock-locations
 * operationId: "VendorCreateStockLocation"
 * summary: "Create a Stock Location"
 * description: "Creates a Stock Location."
 * x-authenticated: true
 * parameters:
 *   - in: query
 *     name: fields
 *     description: The comma-separated fields to include in the response
 *     schema:
 *       type: string
 * requestBody:
 *   content:
 *     application/json:
 *       schema:
 *         $ref: "#/components/schemas/VendorCreateStockLocation"
 * responses:
 *   "201":
 *     description: Created
 *     content:
 *       application/json:
 *         schema:
 *           type: object
 *           properties:
 *             stock_location:
 *               $ref: "#/components/schemas/VendorStockLocation"
 * tags:
 *   - Vendor Stock Locations
 * security:
 *   - api_token: []
 *   - cookie_auth: []
 */
export const POST = async (
  req: AuthenticatedMedusaRequest<VendorCreateStockLocationType>,
  res: MedusaResponse
) => {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY);
  const remoteLink = req.scope.resolve(ContainerRegistrationKeys.REMOTE_LINK);
  const seller = await fetchSellerByAuthActorId(
    req.auth_context.actor_id,
    req.scope
  );

  const { result } = await createStockLocationsWorkflow(req.scope).run({
    input: { locations: [req.validatedBody] },
  });

  await remoteLink.create({
    [SELLER_MODULE]: {
      seller_id: seller.id,
    },
    [Modules.STOCK_LOCATION]: {
      stock_location_id: result[0].id,
    },
  });

  await seedInventoryLevelsForSellerLocation(
    req.scope,
    seller.id,
    result[0].id
  );

  const eventBus = req.scope.resolve(Modules.EVENT_BUS);
  await eventBus.emit({
    name: IntermediateEvents.STOCK_LOCATION_CHANGED,
    data: { id: result[0].id },
  });

  await recalculateOnboardingWorkflow.run({
    container: req.scope,
    input: seller.id,
  });

  const {
    data: [stockLocation],
  } = await query.graph({
    entity: "stock_location",
    fields: req.queryConfig.fields,
    filters: {
      id: result[0].id,
    },
  });

  res.status(201).json({
    stock_location: stockLocation,
  });
};

/**
 * @oas [get] /vendor/stock-locations
 * operationId: "VendorListStockLocations"
 * summary: "List Stock Locations"
 * description: "Retrieves a list of Stock Locations."
 * x-authenticated: true
 * parameters:
 *   - in: query
 *     name: fields
 *     description: The comma-separated fields to include in the response
 *     schema:
 *       type: string
 * responses:
 *   "200":
 *     description: OK
 *     content:
 *       application/json:
 *         schema:
 *           type: object
 *           properties:
 *             stock_locations:
 *               type: array
 *               items:
 *                 $ref: "#/components/schemas/VendorStockLocation"
 * tags:
 *   - Vendor Stock Locations
 * security:
 *   - api_token: []
 *   - cookie_auth: []
 */
export const GET = async (
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) => {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY);

  const { data: sellerLocations, metadata } = await query.graph({
    entity: sellerStockLocationLink.entryPoint,
    fields: req.queryConfig.fields.map((field) => `stock_location.${field}`),
    filters: {
      ...req.filterableFields,
      deleted_at: {
        $eq: null,
      },
    },
    pagination: req.queryConfig.pagination,
  });

  res.status(200).json({
    stock_locations: sellerLocations.map(
      (sellerLocation) => sellerLocation.stock_location
    ),
    count: metadata?.count,
    offset: metadata?.skip,
    limit: metadata?.take,
  });
};
