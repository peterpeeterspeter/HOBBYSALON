import { AnimatePresence } from "motion/react"
import { Suspense, useEffect, useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import { Await, Link, useParams } from "react-router-dom"

import { ColumnDef } from "@tanstack/react-table"
import { Button, Text } from "@medusajs/ui"
import { ProgressBar } from "../../../components/common/progress-bar"
import { Skeleton } from "../../../components/common/skeleton"
import { DataGridSkeleton } from "../../../components/data-grid/components"
import { RouteFocusModal } from "../../../components/modals"
import { ProductStockForm } from "./components/product-stock-form"
import { useProduct, useStockLocations } from "../../../hooks/api"

const PRODUCT_STOCK_FIELDS =
  "*variants,*variants.inventory_items,*variants.inventory_items.inventory,*variants.inventory_items.inventory.location_levels"

export const ProductStock = () => {
  const { t } = useTranslation()

  const { id } = useParams()

  const { product, isLoading: isProductLoading } = useProduct(id!, {
    fields: PRODUCT_STOCK_FIELDS,
  })
  const { stock_locations, isLoading: isStockLoading } = useStockLocations()

  const allVariants = product?.variants?.map((variant) => ({
    ...variant,
    inventory_items: variant.inventory_items?.map((item) => ({
      ...item,
      inventory: item.inventory,
    })),
  }))

  const [isLoading, setIsLoading] = useState(false)
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>()

  useEffect(() => {
    timeoutRef.current = setTimeout(() => {
      setIsLoading(true)
    }, 200)

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  const onLoaded = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }
    setIsLoading(false)
  }

  const hasLocations = (stock_locations?.length || 0) > 0
  const ready = !isProductLoading && !isStockLoading

  return (
    <div>
      <div className="fixed inset-x-0 top-0 z-50 h-1">
        <AnimatePresence>
          {isLoading || isProductLoading || isStockLoading ? (
            <ProgressBar duration={5} />
          ) : null}
        </AnimatePresence>
      </div>
      <RouteFocusModal>
        <RouteFocusModal.Title asChild>
          <span className="sr-only">{t("products.stock.heading")}</span>
        </RouteFocusModal.Title>
        <RouteFocusModal.Description asChild>
          <span className="sr-only">{t("products.stock.description")}</span>
        </RouteFocusModal.Description>
        {ready && !hasLocations ? (
          <div className="flex size-full flex-col items-center justify-center gap-4 px-6 text-center">
            <Text className="text-ui-fg-subtle max-w-md">
              Je hebt nog geen voorraadlocatie. Maak eerst een locatie aan via
              Verzending, daarna kan je hier voorraad toevoegen.
            </Text>
            <div className="flex items-center gap-2">
              <RouteFocusModal.Close asChild>
                <Button variant="secondary" size="small">
                  {t("actions.cancel")}
                </Button>
              </RouteFocusModal.Close>
              <Button size="small" asChild>
                <Link to="/settings/locations/create">Locatie aanmaken</Link>
              </Button>
            </div>
          </div>
        ) : (
          <Suspense fallback={<ProductStockFallback />}>
            <Await resolve={{ allVariants, locations: stock_locations }}>
              {() => {
                return (
                  <ProductStockForm
                    variants={allVariants || []}
                    locations={stock_locations || []}
                    onLoaded={onLoaded}
                  />
                )
              }}
            </Await>
          </Suspense>
        )}
      </RouteFocusModal>
    </div>
  )
}

const ProductStockFallback = () => {
  return (
    <div className="relative flex size-full flex-col items-center justify-center divide-y">
      <div className="flex size-full flex-col divide-y">
        <div className="px-4 py-2">
          <Skeleton className="h-7 w-7" />
        </div>
        <div className="flex-1 overflow-auto">
          <DataGridSkeleton
            columns={Array.from({ length: 10 }) as ColumnDef<any>[]}
          />
        </div>
        <div className="bg-ui-bg-base flex items-center justify-end gap-x-2 p-4">
          <Skeleton className="h-7 w-[59px]" />
          <Skeleton className="h-7 w-[46px]" />
        </div>
      </div>
    </div>
  )
}
