import { getAdminClient } from '@/lib/supabase/admin'
import { DataTable, type DataTableColumn } from '@/components/admin/data-table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'

type CollectionWithCount = {
  id: string
  name: string
  slug: string
  is_active: boolean
  created_at: string
  product_count?: number
}

export default async function CollectionsAdminPage() {
  const adminClient = getAdminClient()

  const { data: collections } = await adminClient
    .from('collections')
    .select('id, name, slug, is_active, created_at')
    .order('sort_order', { ascending: true })

  // Get product count for each collection
  // @ts-ignore - Supabase typing issue with admin client
  const collectionsWithCount = await Promise.all(
    (collections || []).map(async (collection: any) => {
      const { count } = await adminClient
        .from('collection_products')
        .select('*', { count: 'exact', head: true })
        .eq('collection_id', collection.id)

      return {
        ...collection,
        product_count: count || 0,
      }
    })
  )

  const columns: DataTableColumn<CollectionWithCount>[] = [
    { key: 'name', label: 'Name' },
    { key: 'slug', label: 'Slug' },
    { key: 'product_count', label: 'Products' },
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
      key: 'created_at',
      label: 'Created',
      render: (value) => new Date(value).toLocaleDateString(),
    },
  ]

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-3xl font-bold text-solen-black">
            Collections
          </h1>
          <p className="mt-1 font-ui text-sm text-solen-grey">
            Manage product collections
          </p>
        </div>
        <Button variant="primary" size="md">
          <Plus size={16} />
          Add Collection
        </Button>
      </div>

      <DataTable columns={columns} data={collectionsWithCount} />
    </div>
  )
}
