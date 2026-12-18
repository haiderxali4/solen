import { createClient } from '@/lib/supabase/server'
import { DataTable, type DataTableColumn } from '@/components/admin/data-table'
import { Badge } from '@/components/ui/badge'

type CustomerRow = {
  id: string
  full_name: string | null
  email: string | null
  created_at: string
  order_count?: number
  total_spend?: number
}

export default async function CustomersListPage() {
  const supabase = await createClient()

  // Fetch customers with order stats
  const { data: customers } = await supabase
    .from('profiles')
    .select('id, full_name, email, created_at')
    .eq('role', 'customer')
    .order('created_at', { ascending: false })

  // For each customer, get their order count and total spend
  // @ts-ignore - Supabase typing issue with RLS
  const customersWithStats = await Promise.all(
    (customers || []).map(async (customer: any) => {
      const { data: orders } = await supabase
        .from('orders')
        .select('total')
        .eq('user_id', customer.id)
        .neq('order_status', 'cancelled')

      const orderCount = orders?.length || 0
      const totalSpend =
        orders?.reduce((sum: number, order: any) => sum + (order.total || 0), 0) || 0

      return {
        ...customer,
        order_count: orderCount,
        total_spend: totalSpend,
      }
    })
  )

  const columns: DataTableColumn<CustomerRow>[] = [
    {
      key: 'full_name',
      label: 'Name',
      render: (value, row) => {
        if (!value) return row.email || '-'
        const initials = value
          .split(' ')
          .map((n: string) => n[0])
          .join('')
          .toUpperCase()
        return (
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-solen-stone text-solen-black font-ui text-sm font-medium">
              {initials}
            </div>
            <span>{value}</span>
          </div>
        )
      },
    },
    { key: 'email', label: 'Email' },
    { key: 'order_count', label: 'Orders' },
    {
      key: 'total_spend',
      label: 'Total Spend',
      render: (value) => `PKR ${(value || 0).toLocaleString()}`,
    },
    {
      key: 'created_at',
      label: 'Joined',
      render: (value) => new Date(value).toLocaleDateString(),
    },
  ]

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-bold text-solen-black">Customers</h1>
        <p className="mt-1 font-ui text-sm text-solen-grey">
          View and manage your customers
        </p>
      </div>

      {/* Search */}
      <div className="flex gap-4">
        <input
          type="search"
          placeholder="Search customers..."
          className="max-w-xs rounded border border-solen-grey/30 bg-white px-4 py-2 font-ui text-sm text-solen-black placeholder:text-solen-grey/50 focus:border-solen-black focus:outline-none focus:ring-1 focus:ring-solen-black"
        />
      </div>

      <DataTable columns={columns} data={customersWithStats} />
    </div>
  )
}
