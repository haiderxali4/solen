'use client'

import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { X, Plus } from 'lucide-react'
import { createProductAction, updateProductAction } from '@/lib/actions/admin/products'

const productSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  slug: z.string().min(1, 'Slug is required'),
  description: z.string().optional(),
  short_description: z.string().optional(),
  price: z.number().min(0, 'Price must be positive'),
  compare_at_price: z.number().optional(),
  cost_price: z.number().optional(),
  sku: z.string().optional(),
  category_id: z.string().optional(),
  is_active: z.boolean(),
  is_featured: z.boolean(),
  stock_quantity: z.number().min(0, 'Stock must be positive'),
  weight_grams: z.number().optional(),
  material: z.string().optional(),
  care_instructions: z.string().optional(),
})

type ProductFormData = z.infer<typeof productSchema>

type ProductWithRelations = {
  id: string
  name: string
  slug: string
  description: string | null
  short_description: string | null
  price: number
  compare_at_price: number | null
  cost_price: number | null
  sku: string | null
  category_id: string | null
  is_active: boolean
  is_featured: boolean
  stock_quantity: number
  weight_grams: number | null
  material: string | null
  care_instructions: string | null
  images?: { id: string; url: string; alt_text: string | null; sort_order: number }[]
  variants?: {
    id: string
    size: string | null
    color: string | null
    sku: string | null
    price_override: number | null
    stock_quantity: number
  }[]
}

interface ProductFormProps {
  product?: ProductWithRelations
}

export function ProductForm({ product }: ProductFormProps) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: product
      ? {
          name: product.name,
          slug: product.slug,
          description: product.description || '',
          short_description: product.short_description || '',
          price: product.price,
          compare_at_price: product.compare_at_price || undefined,
          cost_price: product.cost_price || undefined,
          sku: product.sku || '',
          category_id: product.category_id || '',
          is_active: product.is_active,
          is_featured: product.is_featured,
          stock_quantity: product.stock_quantity,
          weight_grams: product.weight_grams || undefined,
          material: product.material || '',
          care_instructions: product.care_instructions || '',
        }
      : {
          name: '',
          slug: '',
          description: '',
          short_description: '',
          price: 0,
          is_active: true,
          is_featured: false,
          stock_quantity: 0,
        },
  })

  const name = watch('name')

  // Auto-generate slug from name
  useEffect(() => {
    if (name && !product) {
      const slug = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
      setValue('slug', slug)
    }
  }, [name, product, setValue])

  const onSubmit = async (data: ProductFormData) => {
    setIsSubmitting(true)
    setError(null)

    try {
      if (product) {
        const result = await updateProductAction(product.id, data)
        if (!result.success) throw new Error(result.error)
      } else {
        const result = await createProductAction(data)
        if (!result.success) throw new Error(result.error)
      }

      router.push('/admin/products')
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-w-4xl space-y-8">
      {error && (
        <div className="rounded bg-red-50 border border-red-200 px-4 py-3">
          <p className="font-ui text-sm text-red-800">{error}</p>
        </div>
      )}

      {/* Basic Information */}
      <div className="rounded-lg border border-solen-grey/20 bg-white p-6 space-y-4">
        <h2 className="font-heading text-xl font-bold text-solen-black">
          Basic Information
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block font-ui text-sm font-medium text-solen-black mb-1">
              Name *
            </label>
            <input
              {...register('name')}
              className="w-full rounded border border-solen-grey/30 bg-white px-4 py-2 font-ui text-sm text-solen-black focus:border-solen-black focus:outline-none focus:ring-1 focus:ring-solen-black"
            />
            {errors.name && (
              <p className="mt-1 font-ui text-xs text-red-600">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="block font-ui text-sm font-medium text-solen-black mb-1">
              Slug *
            </label>
            <input
              {...register('slug')}
              className="w-full rounded border border-solen-grey/30 bg-white px-4 py-2 font-ui text-sm text-solen-black focus:border-solen-black focus:outline-none focus:ring-1 focus:ring-solen-black"
            />
            {errors.slug && (
              <p className="mt-1 font-ui text-xs text-red-600">{errors.slug.message}</p>
            )}
          </div>
        </div>

        <div>
          <label className="block font-ui text-sm font-medium text-solen-black mb-1">
            Short Description
          </label>
          <textarea
            {...register('short_description')}
            rows={2}
            className="w-full rounded border border-solen-grey/30 bg-white px-4 py-2 font-ui text-sm text-solen-black focus:border-solen-black focus:outline-none focus:ring-1 focus:ring-solen-black"
          />
        </div>

        <div>
          <label className="block font-ui text-sm font-medium text-solen-black mb-1">
            Description
          </label>
          <textarea
            {...register('description')}
            rows={6}
            className="w-full rounded border border-solen-grey/30 bg-white px-4 py-2 font-ui text-sm text-solen-black focus:border-solen-black focus:outline-none focus:ring-1 focus:ring-solen-black"
          />
        </div>
      </div>

      {/* Pricing */}
      <div className="rounded-lg border border-solen-grey/20 bg-white p-6 space-y-4">
        <h2 className="font-heading text-xl font-bold text-solen-black">Pricing</h2>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block font-ui text-sm font-medium text-solen-black mb-1">
              Price *
            </label>
            <input
              {...register('price', { valueAsNumber: true })}
              type="number"
              step="0.01"
              className="w-full rounded border border-solen-grey/30 bg-white px-4 py-2 font-ui text-sm text-solen-black focus:border-solen-black focus:outline-none focus:ring-1 focus:ring-solen-black"
            />
            {errors.price && (
              <p className="mt-1 font-ui text-xs text-red-600">{errors.price.message}</p>
            )}
          </div>

          <div>
            <label className="block font-ui text-sm font-medium text-solen-black mb-1">
              Compare at Price
            </label>
            <input
              {...register('compare_at_price', { valueAsNumber: true })}
              type="number"
              step="0.01"
              className="w-full rounded border border-solen-grey/30 bg-white px-4 py-2 font-ui text-sm text-solen-black focus:border-solen-black focus:outline-none focus:ring-1 focus:ring-solen-black"
            />
          </div>

          <div>
            <label className="block font-ui text-sm font-medium text-solen-black mb-1">
              Cost Price
            </label>
            <input
              {...register('cost_price', { valueAsNumber: true })}
              type="number"
              step="0.01"
              className="w-full rounded border border-solen-grey/30 bg-white px-4 py-2 font-ui text-sm text-solen-black focus:border-solen-black focus:outline-none focus:ring-1 focus:ring-solen-black"
            />
          </div>
        </div>
      </div>

      {/* Inventory */}
      <div className="rounded-lg border border-solen-grey/20 bg-white p-6 space-y-4">
        <h2 className="font-heading text-xl font-bold text-solen-black">Inventory</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block font-ui text-sm font-medium text-solen-black mb-1">
              SKU
            </label>
            <input
              {...register('sku')}
              className="w-full rounded border border-solen-grey/30 bg-white px-4 py-2 font-ui text-sm text-solen-black focus:border-solen-black focus:outline-none focus:ring-1 focus:ring-solen-black"
            />
          </div>

          <div>
            <label className="block font-ui text-sm font-medium text-solen-black mb-1">
              Stock Quantity *
            </label>
            <input
              {...register('stock_quantity', { valueAsNumber: true })}
              type="number"
              className="w-full rounded border border-solen-grey/30 bg-white px-4 py-2 font-ui text-sm text-solen-black focus:border-solen-black focus:outline-none focus:ring-1 focus:ring-solen-black"
            />
            {errors.stock_quantity && (
              <p className="mt-1 font-ui text-xs text-red-600">
                {errors.stock_quantity.message}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Product Details */}
      <div className="rounded-lg border border-solen-grey/20 bg-white p-6 space-y-4">
        <h2 className="font-heading text-xl font-bold text-solen-black">
          Product Details
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block font-ui text-sm font-medium text-solen-black mb-1">
              Material
            </label>
            <input
              {...register('material')}
              className="w-full rounded border border-solen-grey/30 bg-white px-4 py-2 font-ui text-sm text-solen-black focus:border-solen-black focus:outline-none focus:ring-1 focus:ring-solen-black"
            />
          </div>

          <div>
            <label className="block font-ui text-sm font-medium text-solen-black mb-1">
              Weight (grams)
            </label>
            <input
              {...register('weight_grams', { valueAsNumber: true })}
              type="number"
              className="w-full rounded border border-solen-grey/30 bg-white px-4 py-2 font-ui text-sm text-solen-black focus:border-solen-black focus:outline-none focus:ring-1 focus:ring-solen-black"
            />
          </div>
        </div>

        <div>
          <label className="block font-ui text-sm font-medium text-solen-black mb-1">
            Care Instructions
          </label>
          <textarea
            {...register('care_instructions')}
            rows={3}
            className="w-full rounded border border-solen-grey/30 bg-white px-4 py-2 font-ui text-sm text-solen-black focus:border-solen-black focus:outline-none focus:ring-1 focus:ring-solen-black"
          />
        </div>
      </div>

      {/* Status */}
      <div className="rounded-lg border border-solen-grey/20 bg-white p-6 space-y-4">
        <h2 className="font-heading text-xl font-bold text-solen-black">Status</h2>

        <div className="flex gap-6">
          <label className="flex items-center gap-2">
            <input {...register('is_active')} type="checkbox" className="h-4 w-4" />
            <span className="font-ui text-sm text-solen-black">Active</span>
          </label>

          <label className="flex items-center gap-2">
            <input {...register('is_featured')} type="checkbox" className="h-4 w-4" />
            <span className="font-ui text-sm text-solen-black">Featured</span>
          </label>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-4">
        <Button type="submit" variant="primary" size="lg" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : product ? 'Update Product' : 'Create Product'}
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="lg"
          onClick={() => router.back()}
        >
          Cancel
        </Button>
      </div>
    </form>
  )
}
