import { createClient } from '@/lib/supabase/server'
import { StatCard } from '@/components/admin/stat-card'
import { DataTable, type DataTableColumn } from '@/components/admin/data-table'
import { Package, ShoppingBag, DollarSign, Users, Clock } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

type OrderRow = {
  order_number: string
  email: string
  total: number
  order_status: string
  created_at: string
}

type LowStockProduct = {
  name: string
  sku: string | null
  stock_quantity: number
}

export default async function AdminDashboardPage() {
  const supabase = await createClient()

  // Fetch stats in parallel
  const [
    { count: totalProducts },
    { count: totalOrdersToday },
    { data: revenueData },
    { count: totalCustomers },
    { count: pendingOrders },
    { data: recentOrders },
    { data: lowStockProducts },
  ] = await Promise.all([
    // Total products
    supabase.from('products').select('*', { count: 'exact', head: true }),
    // Total orders today
    supabase
      .from('orders')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', new Date().toISOString().split('T')[0]),
    // Revenue today
    supabase
      .from('orders')
      .select('total')
      .neq('order_status', 'cancelled')
      .gte('created_at', new Date().toISOString().split('T')[0]),
    // Total customers
    supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true })
      .eq('role', 'customer'),
    // Pending orders
    supabase
      .from('orders')
      .select('*', { count: 'exact', head: true })
      .eq('order_status', 'pending'),
    // Recent orders (last 10)
    supabase
      .from('orders')
      .select('order_number, email, total, order_status, created_at')
      .order('created_at', { ascending: false })
      .limit(10),
    // Low stock products (stock < 5)
    supabase
      .from('products')
      .select('name, sku, stock_quantity')
      .lt('stock_quantity', 5)
      .order('stock_quantity', { ascending: true })
      .limit(10),
  ])

  // @ts-ignore - Supabase typing issue
  const revenueToday =
    // @ts-ignore
    revenueData?.reduce((sum, order: any) => sum + (order.total || 0), 0) ?? 0

  const orderColumns: DataTableColumn<OrderRow>[] = [
    { key: 'order_number', label: 'Order #' },
    { key: 'email', label: 'Customer' },
    {
      key: 'total',
      label: 'Total',
      render: (value) => `PKR ${value.toLocaleString()}`,
    },
    {
      key: 'order_status',
      label: 'Status',
      render: (value) => {
        const variant =
          value === 'delivered'
            ? 'success'
            : value === 'cancelled'
            ? 'destructive'
            : value === 'pending'
            ? 'warning'
            : 'default'
        return <Badge variant={variant}>{value}</Badge>
      },
    },
    {
      key: 'created_at',
      label: 'Date',
      render: (value) => new Date(value).toLocaleDateString(),
    },
  ]

  const stockColumns: DataTableColumn<LowStockProduct>[] = [
    { key: 'name', label: 'Product' },
    { key: 'sku', label: 'SKU' },
    {
      key: 'stock_quantity',
      label: 'Stock',
      render: (value) => (
        <Badge variant={value === 0 ? 'destructive' : 'warning'}>{value}</Badge>
      ),
    },
  ]

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-bold text-solen-black">Dashboard</h1>
        <p className="mt-1 font-ui text-sm text-solen-grey">
          Overview of your store performance
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard
          title="Total Products"
          value={totalProducts ?? 0}
          icon={Package}
        />
        <StatCard
          title="Orders Today"
          value={totalOrdersToday ?? 0}
          icon={ShoppingBag}
        />
        <StatCard
          title="Revenue Today"
          value={`PKR ${revenueToday.toLocaleString()}`}
          icon={DollarSign}
        />
        <StatCard
          title="Total Customers"
          value={totalCustomers ?? 0}
          icon={Users}
        />
        <StatCard
          title="Pending Orders"
          value={pendingOrders ?? 0}
          icon={Clock}
        />
      </div>

      {/* Recent Orders */}
      <div>
        <h2 className="mb-4 font-heading text-xl font-bold text-solen-black">
          Recent Orders
        </h2>
        <DataTable columns={orderColumns} data={recentOrders ?? []} />
      </div>

      {/* Low Stock Alert */}
      {lowStockProducts && lowStockProducts.length > 0 && (
        <div>
          <h2 className="mb-4 font-heading text-xl font-bold text-solen-black">
            Low Stock Alert
          </h2>
          <DataTable columns={stockColumns} data={lowStockProducts} />
        </div>
      )}
    </div>
  )
}
