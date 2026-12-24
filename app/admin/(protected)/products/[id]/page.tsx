import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getAdminClient } from '@/lib/supabase/admin'
import { ProductEditor } from '@/components/admin/product-editor'

type Params = Promise<{ id: string }>

export default async function ProductEditPage({ params }: { params: Params }) {
  const { id } = await params
  const adminClient = getAdminClient()

  const [categoriesRes, collectionsRes] = await Promise.all([
    adminClient.from('categories').select('id, name').order('name', { ascending: true }),
    adminClient.from('collections').select('id, name').order('name', { ascending: true }),
  ])

  const categories = categoriesRes.data ?? []
  const collections = collectionsRes.data ?? []

  if (id === 'new') {
    return (
      <div className="p-6 lg:p-8 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="font-editorial text-3xl font-light text-solen-black">
            Add New Footwear
          </h1>
          <Link
            href="/admin/products"
            className="font-ui text-xs uppercase tracking-wider text-solen-charcoal hover:text-solen-black underline underline-offset-4"
          >
            Back to Products
          </Link>
        </div>
        <ProductEditor categories={categories} collections={collections} />
      </div>
    )
  }

  const { data: product, error } = await adminClient
    .from('products')
    .select(
      '*, images:product_images(*), variants:product_variants(*), collection_links:collection_products(collection_id)'
    )
    .eq('id', id)
    .single()

  if (error || !product) {
    notFound()
  }

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-editorial text-3xl font-light text-solen-black">
          Edit {product.name}
        </h1>
        <Link
          href="/admin/products"
          className="font-ui text-xs uppercase tracking-wider text-solen-charcoal hover:text-solen-black underline underline-offset-4"
        >
          Back to Products
        </Link>
      </div>
      <ProductEditor
        initialProduct={product}
        categories={categories}
        collections={collections}
      />
    </div>
  )
}
