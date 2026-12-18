import { notFound } from 'next/navigation'
import { getAdminClient } from '@/lib/supabase/admin'
import { ProductForm } from '@/components/admin/product-form'

type Params = Promise<{ id: string }>

export async function generateMetadata({ params }: { params: Params }) {
  const { id } = await params

  if (id === 'new') {
    return { title: 'Add New Product - Admin' }
  }

  const adminClient = getAdminClient()
  const { data: product } = await adminClient
    .from('products')
    .select('name')
    .eq('id', id)
    .single()

  // @ts-ignore - Supabase typing issue
  const productName = product?.name || 'Product'

  return {
    title: `Edit ${productName} - Admin`,
  }
}

export default async function ProductEditPage({ params }: { params: Params }) {
  const { id } = await params

  if (id === 'new') {
    return (
      <div className="p-8">
        <h1 className="mb-6 font-heading text-3xl font-bold text-solen-black">
          Add New Product
        </h1>
        <ProductForm />
      </div>
    )
  }

  const adminClient = getAdminClient()

  const { data: product, error } = await adminClient
    .from('products')
    .select(
      `
      *,
      images:product_images(*),
      variants:product_variants(*)
    `
    )
    .eq('id', id)
    .single()

  if (error || !product) {
    notFound()
  }

  // @ts-ignore - Supabase typing issue with nested relations
  const productName = product?.name || 'Product'

  return (
    <div className="p-8">
      <h1 className="mb-6 font-heading text-3xl font-bold text-solen-black">
        Edit Product
      </h1>
      <ProductForm product={product as any} />
    </div>
  )
}
