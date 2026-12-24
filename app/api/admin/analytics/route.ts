import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/auth/admin'
import { getAdminClient } from '@/lib/supabase/admin'

export async function GET(request: NextRequest) {
  const auth = await requireAdmin('analytics:read')
  if (!auth.ok) return auth.response

  const { searchParams } = new URL(request.url)
  const range = searchParams.get('range') || '30d'
  const fromParam = searchParams.get('from')
  const toParam = searchParams.get('to')

  const now = new Date()
  let startDate = new Date(now.getTime() - 30 * 86400000)
  let endDate = now

  if (range === 'today') {
    startDate = new Date(now.toISOString().split('T')[0])
  } else if (range === '7d') {
    startDate = new Date(now.getTime() - 7 * 86400000)
  } else if (range === '30d') {
    startDate = new Date(now.getTime() - 30 * 86400000)
  } else if (range === '90d') {
    startDate = new Date(now.getTime() - 90 * 86400000)
  } else if (range === 'custom' && fromParam) {
    startDate = new Date(fromParam)
    if (toParam) {
      endDate = new Date(toParam)
      endDate.setHours(23, 59, 59, 999)
    }
  }

  try {
    const adminClient = getAdminClient()
    const [ordersRes, customersRes, productsRes] = await Promise.all([
      adminClient
        .from('orders')
        .select('id, order_number, email, total, order_status, payment_status, created_at, items:order_items(product_id, product_name, size, quantity, subtotal)')
        .gte('created_at', startDate.toISOString())
        .lte('created_at', endDate.toISOString())
        .order('created_at', { ascending: false }),
      adminClient
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'customer'),
      adminClient
        .from('products')
        .select('id, name, sku, stock_quantity, variants:product_variants(id, size, stock_quantity, is_active)'),
    ])

    const orders = ordersRes.data ?? []
    let paidRevenue = 0
    let pendingRevenue = 0
    let cancelledRevenue = 0
    let pendingOrders = 0
    let completedOrders = 0
    let cancelledOrders = 0

    const productSales = new Map<string, { name: string; units: number; revenue: number }>()
    const sizeSales = new Map<string, number>()

    for (const o of orders) {
      const total = Number(o.total || 0)
      if (o.order_status === 'cancelled' || o.order_status === 'refunded') {
        cancelledOrders++
        cancelledRevenue += total
        continue
      }

      if (o.payment_status === 'paid') {
        paidRevenue += total
      } else {
        pendingRevenue += total
      }

      if (o.order_status === 'pending') pendingOrders++
      if (o.order_status === 'delivered') completedOrders++

      for (const item of o.items ?? []) {
        const key = item.product_id || item.product_name
        const prev = productSales.get(key) ?? { name: item.product_name, units: 0, revenue: 0 }
        prev.units += Number(item.quantity || 0)
        prev.revenue += Number(item.subtotal || 0)
        productSales.set(key, prev)

        if (item.size) {
          sizeSales.set(item.size, (sizeSales.get(item.size) ?? 0) + Number(item.quantity || 0))
        }
      }
    }

    const activeOrderCount = orders.length - cancelledOrders
    const grossRevenue = paidRevenue + pendingRevenue
    const averageOrderValue = activeOrderCount > 0 ? Math.round(grossRevenue / activeOrderCount) : 0

    const bestsellingProducts = Array.from(productSales.values())
      .sort((a, b) => b.units - a.units)
      .slice(0, 8)

    const bestsellingSizes = Array.from(sizeSales.entries())
      .map(([size, units]) => ({ size, units }))
      .sort((a, b) => b.units - a.units)
      .slice(0, 8)

    const products = productsRes.data ?? []
    const lowStockProducts = products.filter((p: { stock_quantity: number }) => p.stock_quantity > 0 && p.stock_quantity <= 5)
    const outOfStockProducts = products.filter((p: { stock_quantity: number }) => p.stock_quantity === 0)

    return NextResponse.json({
      metrics: {
        paidRevenue,
        pendingRevenue,
        cancelledRevenue,
        grossRevenue,
        totalOrders: orders.length,
        pendingOrders,
        completedOrders,
        cancelledOrders,
        averageOrderValue,
        totalCustomers: customersRes.count ?? 0,
        lowStockCount: lowStockProducts.length,
        outOfStockCount: outOfStockProducts.length,
      },
      bestsellingProducts,
      bestsellingSizes,
      lowStockProducts: lowStockProducts.slice(0, 10),
      outOfStockProducts: outOfStockProducts.slice(0, 10),
      recentSales: orders.slice(0, 15),
    })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to compute analytics' },
      { status: 500 }
    )
  }
}
