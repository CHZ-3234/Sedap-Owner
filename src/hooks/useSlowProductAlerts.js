import { useEffect, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchProducts, selectProductsState } from '@/features/products/productsSlice'
import { fetchSales, selectSales } from '@/features/sales/salesSlice'
import { buildSlowProducts } from '@/utils/analytics'

// Unsold products for the whole panel (navbar bell + dashboard banner).
// `alerts` are the ones still waiting for the owner: on the menu and without
// an active discount. Products already discounted or removed are "handled".
export default function useSlowProductAlerts() {
  const dispatch = useDispatch()
  const { orders, status: salesStatus } = useSelector(selectSales)
  const { items: products, status: productsStatus } = useSelector(selectProductsState)

  useEffect(() => {
    if (salesStatus === 'idle') dispatch(fetchSales())
    if (productsStatus === 'idle') dispatch(fetchProducts())
  }, [dispatch, salesStatus, productsStatus])

  return useMemo(() => {
    const slow = buildSlowProducts(orders, products)
    const alerts = slow.filter(
      (product) => product.available !== false && !product.discountActive,
    )
    return { slow, alerts }
  }, [orders, products])
}
