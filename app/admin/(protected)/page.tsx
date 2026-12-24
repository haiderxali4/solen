import Link from 'next/link'
import { getAdminClient } from '@/lib/supabase/admin'
import { getAdminSession } from '@/lib/auth/admin'
import { StatCard } from '@/components/admin/stat-card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Package,
  ShoppingBag,
  DollarSign,
  Users,
  Clock,
  AlertTriangle,
  Plus,
} from 'lucide-react'

export default async function AdminDashboardPage() {
  const session = await getAdminSession()
  const adminClient = getAdminClient()

  const [
    productsRes,
    ordersTodayRes,
    paidOrdersRes,
    customersRes,
    pendingRes,
    recentOrdersRes,
    lowStockVariantsRes,
  ] = await Promise.all([
    adminClient.from('products').select('id', { count: 'exact', head: true }),
    adminClient
      .from('orders')
      .select('id', { count: 'exact', head: true })
      .gte('created_at', new Date().toISOString().split('T')[0]),
    adminClient
      .from('orders')
      .select('total, payment_status, order_status')
      .neq('order_status', 'cancelled')
      .neq('order_status', 'refunded'),
    adminClient
      .from('profiles')
      .select('id', { count: 'exact', head: true })
      .eq('role', 'customer'),
    adminClient
      .from('orders')
      .select('id', { count: 'exact', head: true })
      .eq('order_status', 'pending'),
    adminClient
      .from('orders')
      .select('id, order_number, email, total, order_status, payment_status, created_at')
      .order('created_at', { ascending: false })
      .limit(8),
    adminClient
      .from('product_variants')
      .select('id, size, stock_quantity, product:products(id, name, sku)')
      .lt('stock_quantity', 4)
      .eq('is_active', true)
      .order('stock_quantity', { ascending: true })
      .limit(8),
  ])

  const schemaMissing = Boolean(
    productsRes.error?.message?.includes('schema cache') ||
      productsRes.error?.message?.includes('does not exist')
  )

  const ordersList = paidOrdersRes.data ?? []
  const paidRevenue = ordersList
    .filter((o: { payment_status: string }) => o.payment_status === 'paid')
    .reduce((sum: number, o: { total: number }) => sum + Number(o.total || 0), 0)
  const pendingRevenue = ordersList
    .filter((o: { payment_status: string }) => o.payment_status !== 'paid')
    .reduce((sum: number, o: { total: number }) => sum + Number(o.total || 0), 0)

  const recentOrders = recentOrdersRes.data ?? []
  const lowStockSizes = lowStockVariantsRes.data ?? []

  return (
    <div className="p-6 lg:p-8 space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="font-ui text-[10px] uppercase tracking-[0.22em] text-solen-grey">
            Control Center · {session?.role}
          </span>
          <h1 className="mt-1 font-editorial text-3xl font-light text-solen-black sm:text-4xl">
            Store Overview
          </h1>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" size="sm" asChild>
            <Link href="/admin/storefront">Storefront Editor</Link>
          </Button>
          <Button variant="primary" size="sm" asChild>
            <Link href="/admin/products/new">
              <Plus size={14} />
              Add Shoe
            </Link>
          </Button>
        </div>
      </div>

      {schemaMissing && (
        <div className="rounded-[2px] border border-amber-400 bg-amber-50 p-5 text-amber-950">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 shrink-0 text-amber-700" size={18} />
            <div className="space-y-1">
              <h2 className="font-ui text-sm font-semibold">
                Database Migrations Required in Supabase
              </h2>
              <p className="font-ui text-xs leading-relaxed">
                Your Supabase project is connected and your Super Admin account (
                <code className="font-mono">adil@gmail.com</code>) is authenticated, but the{' '}
                <code className="font-mono">public</code> schema tables have not been created yet.
                Run <code className="font-mono">supabase/FULL_SETUP_APPLY_IN_SQL_EDITOR.sql</code> in
                your Supabase SQL Editor to activate all tables, storage buckets, and RLS policies.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          title="Paid Revenue"
          value={`PKR ${paidRevenue.toLocaleString()}`}
          icon={DollarSign}
          description={`+ PKR ${pendingRevenue.toLocaleString()} pending`}
        />
        <StatCard
          title="Orders Today"
          value={ordersTodayRes.count ?? 0}
          icon={ShoppingBag}
        />
        <StatCard
          title="Pending Orders"
          value={pendingRes.count ?? 0}
          icon={Clock}
        />
        <StatCard
          title="Total Products"
          value={productsRes.count ?? 0}
          icon={Package}
        />
        <StatCard
          title="Customers"
          value={customersRes.count ?? 0}
          icon={Users}
        />
      </div>

      {/* Two-column operational tables */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Orders */}
        <div className="rounded-[2px] border border-solen-stone/30 bg-solen-white p-6">
          <div className="mb-4 flex items-center justify-between border-b border-solen-stone/20 pb-3">
            <h2 className="font-editorial text-xl font-normal text-solen-black">
              Recent Orders
            </h2>
            <Link
              href="/admin/orders"
              className="font-ui text-[11px] uppercase tracking-[0.16em] text-solen-charcoal hover:text-solen-black underline underline-offset-4"
            >
              View All
            </Link>
          </div>
          {recentOrders.length === 0 ? (
            <p className="py-8 text-center font-ui text-sm text-solen-grey">
              No orders recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-solen-stone/15">
              {recentOrders.map(
                (o: {
                  id: string
                  order_number: string
                  email: string
                  total: number
                  order_status: string
                  payment_status: string
                }) => (
                  <Link
                    key={o.id}
                    href={`/admin/orders/${o.id}`}
                    className="flex items-center justify-between py-3 hover:bg-solen-off-white/60 px-2 -mx-2 rounded transition-colors"
                  >
                    <div>
                      <p className="font-ui text-sm font-medium text-solen-black">
                        {o.order_number}
                      </p>
                      <p className="font-ui text-xs text-solen-grey">{o.email}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-ui text-sm font-medium text-solen-black">
                        PKR {Number(o.total || 0).toLocaleString()}
                      </p>
                      <div className="mt-1 flex justify-end gap-1.5">
                        <Badge
                          variant={
                            o.order_status === 'delivered'
                              ? 'success'
                              : o.order_status === 'cancelled'
                                ? 'destructive'
                                : o.order_status === 'pending'
                                  ? 'warning'
                                  : 'default'
                          }
                        >
                          {o.order_status}
                        </Badge>
                      </div>
                    </div>
                  </Link>
                )
              )}
            </div>
          )}
        </div>

        {/* Low Stock Sizes */}
        <div className="rounded-[2px] border border-solen-stone/30 bg-solen-white p-6">
          <div className="mb-4 flex items-center justify-between border-b border-solen-stone/20 pb-3">
            <h2 className="font-editorial text-xl font-normal text-solen-black">
              Low & Out-of-Stock Sizes
            </h2>
            <Link
              href="/admin/inventory"
              className="font-ui text-[11px] uppercase tracking-[0.16em] text-solen-charcoal hover:text-solen-black underline underline-offset-4"
            >
              Inventory
            </Link>
          </div>
          {lowStockSizes.length === 0 ? (
            <p className="py-8 text-center font-ui text-sm text-solen-grey">
              All active shoe sizes are adequately stocked.
            </p>
          ) : (
            <div className="divide-y divide-solen-stone/15">
              {lowStockSizes.map(
                (v: {
                  id: string
                  size: string | null
                  stock_quantity: number
                  product: { id: string; name: string; sku: string | null } | null
                }) => (
                  <div key={v.id} className="flex items-center justify-between py-3">
                    <div>
                      <p className="font-ui text-sm font-medium text-solen-black">
                        {v.product?.name || 'Shoe'} — Size {v.size || '-'}
                      </p>
                      <p className="font-ui text-xs text-solen-grey">
                        SKU: {v.product?.sku || '-'}
                      </p>
                    </div>
                    <Badge variant={v.stock_quantity === 0 ? 'destructive' : 'warning'}>
                      {v.stock_quantity === 0 ? 'Out of stock' : `${v.stock_quantity} left`}
                    </Badge>
                  </div>
                )
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
