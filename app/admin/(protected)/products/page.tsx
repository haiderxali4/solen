import Link from 'next/link'
import Image from 'next/image'
import { getAdminClient } from '@/lib/supabase/admin'
import { DataTable, type DataTableColumn } from '@/components/admin/data-table'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Plus, Pencil, Trash2 } from 'lucide-react'

type ProductWithCategory = {
  id: string
  name: string
  slug: string
  sku: string | null
  price: number
  stock_quantity: number
  is_active: boolean
  category: { name: string } | null
  images: { url: string; is_primary: boolean }[]
}

export default async function ProductsListPage() {
  const adminClient = getAdminClient()

  const { data: products } = await adminClient
    .from('products')
    .select(
      `
      id,
      name,
      slug,
      sku,
      price,
      stock_quantity,
      is_active,
      category:categories(name),
      images:product_images(url, is_primary)
    `
    )
    .order('created_at', { ascending: false })

  const columns: DataTableColumn<ProductWithCategory>[] = [
    {
      key: 'images',
      label: 'Image',
      render: (images) => {
        const primaryImage = images?.find((img: any) => img.is_primary)?.url || images?.[0]?.url
        return primaryImage ? (
          <Image
            src={primaryImage}
            alt="Product"
            width={60}
            height={60}
            className="rounded object-cover"
          />
        ) : (
          <div className="h-[60px] w-[60px] rounded bg-solen-stone/30" />
        )
      },
    },
    { key: 'name', label: 'Name' },
    { key: 'sku', label: 'SKU', render: (value) => value || '-' },
    {
      key: 'category',
      label: 'Category',
      render: (value) => value?.name || '-',
    },
    {
      key: 'price',
      label: 'Price',
      render: (value) => `PKR ${value.toLocaleString()}`,
    },
    {
      key: 'stock_quantity',
      label: 'Stock',
      render: (value) => {
        const variant = value === 0 ? 'destructive' : value < 5 ? 'warning' : 'default'
        return <Badge variant={variant}>{value}</Badge>
      },
    },
    {
      key: 'is_active',
      label: 'Status',
      render: (value) => (
        <Badge variant={value ? 'success' : 'default'}>
          {value ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      key: 'id',
      label: 'Actions',
      render: (_, row) => (
        <div className="flex items-center gap-2">
          <Link href={`/admin/products/${row.id}`}>
            <Button variant="ghost" size="sm">
              <Pencil size={16} />
            </Button>
          </Link>
          <Button variant="ghost" size="sm">
            <Trash2 size={16} className="text-red-600" />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-3xl font-bold text-solen-black">Products</h1>
          <p className="mt-1 font-ui text-sm text-solen-grey">
            Manage your product catalog
          </p>
        </div>
        <Link href="/admin/products/new">
          <Button variant="primary" size="md">
            <Plus size={16} />
            Add Product
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <input
          type="search"
          placeholder="Search products..."
          className="max-w-xs rounded border border-solen-grey/30 bg-white px-4 py-2 font-ui text-sm text-solen-black placeholder:text-solen-grey/50 focus:border-solen-black focus:outline-none focus:ring-1 focus:ring-solen-black"
        />
      </div>

      <DataTable columns={columns} data={products ?? []} />
    </div>
  )
}
