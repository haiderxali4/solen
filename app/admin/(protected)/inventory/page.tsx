import { getAdminClient } from '@/lib/supabase/admin'
import { DataTable, type DataTableColumn } from '@/components/admin/data-table'
import { Badge } from '@/components/ui/badge'

type InventoryRow = {
  id: string
  name: string
  sku: string | null
  stock_quantity: number
  variants?: {
    id: string
    size: string | null
    color: string | null
    sku: string | null
    stock_quantity: number
  }[]
}

export default async function InventoryPage() {
  const adminClient = getAdminClient()

  const { data: products } = await adminClient
    .from('products')
    .select(
      `
      id,
      name,
      sku,
      stock_quantity,
      variants:product_variants(id, size, color, sku, stock_quantity)
    `
    )
    .order('name', { ascending: true })

  const columns: DataTableColumn<InventoryRow>[] = [
    { key: 'name', label: 'Product' },
    { key: 'sku', label: 'SKU', render: (value) => value || '-' },
    {
      key: 'stock_quantity',
      label: 'Stock',
      render: (value) => {
        const variant = value === 0 ? 'destructive' : value < 5 ? 'warning' : 'success'
        return <Badge variant={variant}>{value}</Badge>
      },
    },
    {
      key: 'variants',
      label: 'Variants',
      render: (variants) => {
        if (!variants || variants.length === 0) return '-'
        return <span className="font-ui text-xs text-solen-grey">{variants.length} variants</span>
      },
    },
  ]

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-bold text-solen-black">Inventory</h1>
        <p className="mt-1 font-ui text-sm text-solen-grey">
          Manage product stock levels
        </p>
      </div>

      <DataTable columns={columns} data={products ?? []} />
    </div>
  )
}
