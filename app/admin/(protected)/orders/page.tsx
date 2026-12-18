import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { DataTable, type DataTableColumn } from '@/components/admin/data-table'
import { Badge } from '@/components/ui/badge'

type OrderRow = {
  id: string
  order_number: string
  email: string
  total: number
  payment_method: string | null
  order_status: string
  created_at: string
}

export default async function OrdersListPage() {
  const supabase = await createClient()

  const { data: orders } = await supabase
    .from('orders')
    .select('id, order_number, email, total, payment_method, order_status, created_at')
    .order('created_at', { ascending: false })
    .limit(100)

  const columns: DataTableColumn<OrderRow>[] = [
    {
      key: 'order_number',
      label: 'Order #',
      render: (value, row) => (
        <Link
          href={`/admin/orders/${row.id}`}
          className="font-medium text-solen-black hover:underline"
        >
          {value}
        </Link>
      ),
    },
    { key: 'email', label: 'Customer' },
    {
      key: 'total',
      label: 'Total',
      render: (value) => `PKR ${value.toLocaleString()}`,
    },
    {
      key: 'payment_method',
      label: 'Payment',
      render: (value) => {
        if (!value) return '-'
        return <Badge variant="default">{value}</Badge>
      },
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

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-bold text-solen-black">Orders</h1>
        <p className="mt-1 font-ui text-sm text-solen-grey">
          Manage customer orders
        </p>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <select className="rounded border border-solen-grey/30 bg-white px-4 py-2 font-ui text-sm text-solen-black focus:border-solen-black focus:outline-none focus:ring-1 focus:ring-solen-black">
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="processing">Processing</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>

        <select className="rounded border border-solen-grey/30 bg-white px-4 py-2 font-ui text-sm text-solen-black focus:border-solen-black focus:outline-none focus:ring-1 focus:ring-solen-black">
          <option value="">All Time</option>
          <option value="today">Today</option>
          <option value="week">This Week</option>
          <option value="month">This Month</option>
        </select>
      </div>

      <DataTable columns={columns} data={orders ?? []} />
    </div>
  )
}
