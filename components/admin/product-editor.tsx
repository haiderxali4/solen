'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { SHOE_SIZES } from '@/lib/auth/roles'
import { slugify } from '@/lib/utils/format'
import { Upload, ArrowUp, ArrowDown, Trash2, Star, Plus } from 'lucide-react'

interface ImageItem {
  url: string
  alt_text: string
  sort_order: number
  is_primary: boolean
}

interface VariantItem {
  id?: string
  size: string
  sku: string
  price_override: string
  stock_quantity: number
  is_active: boolean
}

interface CategoryOption {
  id: string
  name: string
}

interface CollectionOption {
  id: string
  name: string
}

interface ProductEditorProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  initialProduct?: any
  categories: CategoryOption[]
  collections: CollectionOption[]
}

export function ProductEditor({
  initialProduct,
  categories,
  collections,
}: ProductEditorProps) {
  const router = useRouter()
  const isEditing = Boolean(initialProduct?.id)

  const [name, setName] = useState<string>(initialProduct?.name ?? '')
  const [slug, setSlug] = useState<string>(initialProduct?.slug ?? '')
  const [sku, setSku] = useState<string>(initialProduct?.sku ?? '')
  const [shortDescription, setShortDescription] = useState<string>(
    initialProduct?.short_description ?? ''
  )
  const [description, setDescription] = useState<string>(initialProduct?.description ?? '')
  const [categoryId, setCategoryId] = useState<string>(initialProduct?.category_id ?? '')
  const [selectedCollections, setSelectedCollections] = useState<string[]>(
    (initialProduct?.collection_links ?? []).map((l: { collection_id: string }) => l.collection_id)
  )
  const [price, setPrice] = useState<string>(
    initialProduct?.price != null ? String(initialProduct.price) : ''
  )
  const [compareAtPrice, setCompareAtPrice] = useState<string>(
    initialProduct?.compare_at_price != null ? String(initialProduct.compare_at_price) : ''
  )
  const [salePrice, setSalePrice] = useState<string>(
    initialProduct?.sale_price != null ? String(initialProduct.sale_price) : ''
  )
  const [status, setStatus] = useState<'draft' | 'published' | 'unpublished' | 'archived'>(
    initialProduct?.status ?? (initialProduct?.is_active === false ? 'unpublished' : 'published')
  )
  const [isFeatured, setIsFeatured] = useState<boolean>(initialProduct?.is_featured ?? false)
  const [isNewArrival, setIsNewArrival] = useState<boolean>(initialProduct?.is_new_arrival ?? false)
  const [isBestseller, setIsBestseller] = useState<boolean>(initialProduct?.is_bestseller ?? false)
  const [tagsText, setTagsText] = useState<string>((initialProduct?.tags ?? []).join(', '))
  const [material, setMaterial] = useState<string>(initialProduct?.material ?? '')
  const [seoTitle, setSeoTitle] = useState<string>(initialProduct?.seo_title ?? '')
  const [seoDescription, setSeoDescription] = useState<string>(
    initialProduct?.seo_description ?? ''
  )

  const [images, setImages] = useState<ImageItem[]>(() => {
    const existing = (initialProduct?.images ?? []) as ImageItem[]
    return [...existing].sort((a, b) => a.sort_order - b.sort_order)
  })
  const [manualImageUrl, setManualImageUrl] = useState('')
  const [uploading, setUploading] = useState(false)

  // Initialize Shoe Size Matrix (36-46)
  const [variants, setVariants] = useState<VariantItem[]>(() => {
    const existingBySize = new Map<string, VariantItem>()
    for (const v of initialProduct?.variants ?? []) {
      if (v.size) {
        existingBySize.set(String(v.size), {
          id: v.id,
          size: String(v.size),
          sku: v.sku ?? '',
          price_override: v.price_override != null ? String(v.price_override) : '',
          stock_quantity: Number(v.stock_quantity ?? 0),
          is_active: v.is_active !== false,
        })
      }
    }
    return SHOE_SIZES.map((sz) => {
      const found = existingBySize.get(sz)
      if (found) return found
      return {
        size: sz,
        sku: '',
        price_override: '',
        stock_quantity: 0,
        is_active: ['39', '40', '41', '42', '43'].includes(sz),
      }
    })
  })

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files
    if (!files || files.length === 0) return
    setUploading(true)
    setError(null)

    try {
      for (const file of Array.from(files)) {
        const fd = new FormData()
        fd.append('file', file)
        fd.append('folder', 'products')
        const res = await fetch('/api/admin/upload', { method: 'POST', body: fd })
        const json = await res.json()
        if (!res.ok) throw new Error(json.error || 'Upload failed')

        setImages((prev) => [
          ...prev,
          {
            url: json.url,
            alt_text: name || file.name,
            sort_order: prev.length,
            is_primary: prev.length === 0,
          },
        ])
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  function addManualImage() {
    const url = manualImageUrl.trim()
    if (!url) return
    setImages((prev) => [
      ...prev,
      {
        url,
        alt_text: name || 'Product image',
        sort_order: prev.length,
        is_primary: prev.length === 0,
      },
    ])
    setManualImageUrl('')
  }

  function moveImage(index: number, dir: -1 | 1) {
    const target = index + dir
    if (target < 0 || target >= images.length) return
    const copy = [...images]
    const [item] = copy.splice(index, 1)
    copy.splice(target, 0, item)
    setImages(copy.map((img, i) => ({ ...img, sort_order: i })))
  }

  function setPrimaryImage(index: number) {
    setImages((prev) => prev.map((img, i) => ({ ...img, is_primary: i === index })))
  }

  function removeImage(index: number) {
    setImages((prev) => {
      const next = prev.filter((_, i) => i !== index).map((img, i) => ({ ...img, sort_order: i }))
      if (next.length > 0 && !next.some((i) => i.is_primary)) {
        next[0].is_primary = true
      }
      return next
    })
  }

  function updateVariant(size: string, patch: Partial<VariantItem>) {
    setVariants((prev) => prev.map((v) => (v.size === size ? { ...v, ...patch } : v)))
  }

  function toggleCollection(id: string) {
    setSelectedCollections((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    setSuccessMsg(null)

    try {
      const payload = {
        name: name.trim(),
        slug: slug.trim() || slugify(name),
        sku: sku.trim() || null,
        short_description: shortDescription.trim() || null,
        description: description.trim() || null,
        category_id: categoryId || null,
        collection_ids: selectedCollections,
        price: Number(price || 0),
        compare_at_price: compareAtPrice ? Number(compareAtPrice) : null,
        sale_price: salePrice ? Number(salePrice) : null,
        status,
        is_active: status === 'published',
        is_featured: isFeatured,
        is_new_arrival: isNewArrival,
        is_bestseller: isBestseller,
        tags: tagsText
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        material: material.trim() || null,
        seo_title: seoTitle.trim() || null,
        seo_description: seoDescription.trim() || null,
        images,
        variants: variants.map((v) => ({
          id: v.id,
          size: v.size,
          sku: v.sku.trim() || (sku ? `${sku.trim()}-${v.size}` : null),
          price_override: v.price_override ? Number(v.price_override) : null,
          stock_quantity: Math.max(0, Number(v.stock_quantity || 0)),
          is_active: v.is_active,
        })),
      }

      const url = isEditing ? `/api/admin/products/${initialProduct.id}` : '/api/admin/products'
      const method = isEditing ? 'PATCH' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Failed to save product')

      setSuccessMsg(isEditing ? 'Product updated.' : 'Product created.')
      if (!isEditing && json.product?.id) {
        router.push(`/admin/products/${json.product.id}`)
      } else {
        router.refresh()
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const totalSizeStock = variants
    .filter((v) => v.is_active)
    .reduce((sum, v) => sum + Number(v.stock_quantity || 0), 0)

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-6xl">
      {error && (
        <div className="rounded border border-red-300 bg-red-50 px-4 py-3 font-ui text-sm text-red-800">
          {error}
        </div>
      )}
      {successMsg && (
        <div className="rounded border border-emerald-300 bg-emerald-50 px-4 py-3 font-ui text-sm text-emerald-800">
          {successMsg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left 8 cols: Core Info, Images, Size Matrix */}
        <div className="lg:col-span-8 space-y-6">
          {/* Basic Details */}
          <section className="rounded-[2px] border border-solen-stone/30 bg-solen-white p-6 space-y-4">
            <h2 className="font-editorial text-xl text-solen-black">Product Information</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block font-ui text-xs uppercase tracking-wider text-solen-grey mb-1">
                  Product Name *
                </label>
                <input
                  required
                  value={name}
                  onChange={(e) => {
                    const val = e.target.value
                    setName(val)
                    if (!isEditing) setSlug(slugify(val))
                  }}
                  className="w-full rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm text-solen-black focus:border-solen-black focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-ui text-xs uppercase tracking-wider text-solen-grey mb-1">
                  Slug *
                </label>
                <input
                  required
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="w-full rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm text-solen-black focus:border-solen-black focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-ui text-xs uppercase tracking-wider text-solen-grey mb-1">
                  SKU
                </label>
                <input
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  placeholder="TK-BOOT-001"
                  className="w-full rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm text-solen-black focus:border-solen-black focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-ui text-xs uppercase tracking-wider text-solen-grey mb-1">
                  Material
                </label>
                <input
                  value={material}
                  onChange={(e) => setMaterial(e.target.value)}
                  placeholder="Full-grain calfskin"
                  className="w-full rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm text-solen-black focus:border-solen-black focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block font-ui text-xs uppercase tracking-wider text-solen-grey mb-1">
                Short Description
              </label>
              <input
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                className="w-full rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm text-solen-black focus:border-solen-black focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-ui text-xs uppercase tracking-wider text-solen-grey mb-1">
                Full Description
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm text-solen-black focus:border-solen-black focus:outline-none"
              />
            </div>
          </section>

          {/* Product Images */}
          <section className="rounded-[2px] border border-solen-stone/30 bg-solen-white p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-editorial text-xl text-solen-black">Product Images</h2>
                <p className="font-ui text-xs text-solen-grey">
                  Upload transparent cutouts or studio shots (PNG, WebP, JPEG, max 5 MB).
                </p>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-[2px] bg-solen-black px-4 py-2 font-ui text-xs uppercase tracking-wider text-solen-off-white hover:bg-solen-charcoal">
                <Upload size={14} />
                {uploading ? 'Uploading…' : 'Upload Images'}
                <input
                  type="file"
                  multiple
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  className="sr-only"
                  onChange={handleFileUpload}
                  disabled={uploading}
                />
              </label>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={manualImageUrl}
                onChange={(e) => setManualImageUrl(e.target.value)}
                placeholder="Or paste image URL (e.g. /images/shoes/obsidian-chelsea-boot.png)"
                className="flex-1 rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm text-solen-black focus:border-solen-black focus:outline-none"
              />
              <Button type="button" variant="secondary" size="md" onClick={addManualImage}>
                <Plus size={14} />
                Add URL
              </Button>
            </div>

            {images.length > 0 && (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {images.map((img, idx) => (
                  <div
                    key={`${img.url}-${idx}`}
                    className="rounded-[2px] border border-solen-stone/30 bg-solen-off-white p-2 space-y-2"
                  >
                    <div className="relative aspect-[4/3] w-full bg-white">
                      <Image
                        src={img.url}
                        alt={img.alt_text || 'Preview'}
                        fill
                        className="object-contain p-2"
                        sizes="200px"
                      />
                      {img.is_primary && (
                        <span className="absolute top-1.5 left-1.5 rounded bg-solen-black px-1.5 py-0.5 font-ui text-[9px] uppercase tracking-wider text-white">
                          Primary
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-1">
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => moveImage(idx, -1)}
                          disabled={idx === 0}
                          className="p-1 text-solen-charcoal hover:text-solen-black disabled:opacity-30"
                          title="Move left"
                        >
                          <ArrowUp size={13} className="-rotate-90" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveImage(idx, 1)}
                          disabled={idx === images.length - 1}
                          className="p-1 text-solen-charcoal hover:text-solen-black disabled:opacity-30"
                          title="Move right"
                        >
                          <ArrowDown size={13} className="-rotate-90" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPrimaryImage(idx)}
                        className={`p-1 ${img.is_primary ? 'text-amber-600' : 'text-solen-grey hover:text-solen-black'}`}
                        title="Set as primary"
                      >
                        <Star size={14} fill={img.is_primary ? 'currentColor' : 'none'} />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeImage(idx)}
                        className="p-1 text-red-600 hover:text-red-800"
                        title="Remove image"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Shoe Size Matrix (36 - 46) */}
          <section className="rounded-[2px] border border-solen-stone/30 bg-solen-white p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-editorial text-xl text-solen-black">
                  Shoe Size & Stock Matrix (EU 36–46)
                </h2>
                <p className="font-ui text-xs text-solen-grey">
                  Total active stock across sizes: <strong>{totalSizeStock}</strong> units
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-solen-stone/30 font-ui text-[11px] uppercase tracking-wider text-solen-grey">
                    <th className="py-2 pr-3">Size</th>
                    <th className="py-2 pr-3">Enabled</th>
                    <th className="py-2 pr-3">Stock Qty</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 pr-3">Size SKU</th>
                    <th className="py-2">Price Override</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-solen-stone/15 font-ui text-sm">
                  {variants.map((v) => {
                    const stockBadge = !v.is_active
                      ? { label: 'Disabled', variant: 'default' as const }
                      : v.stock_quantity === 0
                        ? { label: 'Out of stock', variant: 'destructive' as const }
                        : v.stock_quantity <= 3
                          ? { label: 'Low stock', variant: 'warning' as const }
                          : { label: 'In stock', variant: 'success' as const }

                    return (
                      <tr key={v.size}>
                        <td className="py-2.5 pr-3 font-medium text-solen-black">EU {v.size}</td>
                        <td className="py-2.5 pr-3">
                          <input
                            type="checkbox"
                            checked={v.is_active}
                            onChange={(e) => updateVariant(v.size, { is_active: e.target.checked })}
                            className="h-4 w-4 accent-solen-black"
                          />
                        </td>
                        <td className="py-2.5 pr-3">
                          <input
                            type="number"
                            min={0}
                            disabled={!v.is_active}
                            value={v.stock_quantity}
                            onChange={(e) =>
                              updateVariant(v.size, {
                                stock_quantity: Math.max(0, parseInt(e.target.value || '0', 10)),
                              })
                            }
                            className="w-20 rounded-[2px] border border-solen-stone/50 px-2 py-1 text-sm disabled:opacity-40"
                          />
                        </td>
                        <td className="py-2.5 pr-3">
                          <Badge variant={stockBadge.variant}>{stockBadge.label}</Badge>
                        </td>
                        <td className="py-2.5 pr-3">
                          <input
                            type="text"
                            value={v.sku}
                            onChange={(e) => updateVariant(v.size, { sku: e.target.value })}
                            placeholder={sku ? `${sku}-${v.size}` : `SKU-${v.size}`}
                            className="w-32 rounded-[2px] border border-solen-stone/50 px-2 py-1 text-xs"
                          />
                        </td>
                        <td className="py-2.5">
                          <input
                            type="number"
                            min={0}
                            value={v.price_override}
                            onChange={(e) => updateVariant(v.size, { price_override: e.target.value })}
                            placeholder="Default"
                            className="w-24 rounded-[2px] border border-solen-stone/50 px-2 py-1 text-xs"
                          />
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* SEO */}
          <section className="rounded-[2px] border border-solen-stone/30 bg-solen-white p-6 space-y-4">
            <h2 className="font-editorial text-xl text-solen-black">SEO & Tags</h2>
            <div>
              <label className="block font-ui text-xs uppercase tracking-wider text-solen-grey mb-1">
                Tags (comma-separated)
              </label>
              <input
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="leather, boots, minimalist, winter"
                className="w-full rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm"
              />
            </div>
            <div>
              <label className="block font-ui text-xs uppercase tracking-wider text-solen-grey mb-1">
                SEO Title
              </label>
              <input
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                className="w-full rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm"
              />
            </div>
            <div>
              <label className="block font-ui text-xs uppercase tracking-wider text-solen-grey mb-1">
                SEO Description
              </label>
              <textarea
                rows={2}
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                className="w-full rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm"
              />
            </div>
          </section>
        </div>

        {/* Right 4 cols: Publishing, Pricing, Organization */}
        <div className="lg:col-span-4 space-y-6">
          <section className="rounded-[2px] border border-solen-stone/30 bg-solen-white p-6 space-y-4">
            <h2 className="font-editorial text-xl text-solen-black">Publishing</h2>
            <div>
              <label className="block font-ui text-xs uppercase tracking-wider text-solen-grey mb-1">
                Product Status
              </label>
              <select
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as 'draft' | 'published' | 'unpublished' | 'archived')
                }
                className="w-full rounded-[2px] border border-solen-stone/50 bg-white px-3 py-2 font-ui text-sm"
              >
                <option value="published">Published (Visible on Store)</option>
                <option value="draft">Draft</option>
                <option value="unpublished">Unpublished</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            <div className="space-y-2 pt-2">
              <label className="flex items-center gap-2 font-ui text-sm text-solen-black">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="h-4 w-4 accent-solen-black"
                />
                Featured Product
              </label>
              <label className="flex items-center gap-2 font-ui text-sm text-solen-black">
                <input
                  type="checkbox"
                  checked={isNewArrival}
                  onChange={(e) => setIsNewArrival(e.target.checked)}
                  className="h-4 w-4 accent-solen-black"
                />
                New Arrival
              </label>
              <label className="flex items-center gap-2 font-ui text-sm text-solen-black">
                <input
                  type="checkbox"
                  checked={isBestseller}
                  onChange={(e) => setIsBestseller(e.target.checked)}
                  className="h-4 w-4 accent-solen-black"
                />
                Bestseller
              </label>
            </div>

            <Button type="submit" variant="primary" size="lg" disabled={saving} className="w-full">
              {saving ? 'Saving…' : isEditing ? 'Save Changes' : 'Create Product'}
            </Button>
          </section>

          <section className="rounded-[2px] border border-solen-stone/30 bg-solen-white p-6 space-y-4">
            <h2 className="font-editorial text-xl text-solen-black">Pricing (PKR)</h2>
            <div>
              <label className="block font-ui text-xs uppercase tracking-wider text-solen-grey mb-1">
                Base Price (PKR) *
              </label>
              <input
                required
                type="number"
                min={0}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm"
              />
            </div>
            <div>
              <label className="block font-ui text-xs uppercase tracking-wider text-solen-grey mb-1">
                Compare-At / Original Price
              </label>
              <input
                type="number"
                min={0}
                value={compareAtPrice}
                onChange={(e) => setCompareAtPrice(e.target.value)}
                className="w-full rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm"
              />
            </div>
            <div>
              <label className="block font-ui text-xs uppercase tracking-wider text-solen-grey mb-1">
                Sale Price
              </label>
              <input
                type="number"
                min={0}
                value={salePrice}
                onChange={(e) => setSalePrice(e.target.value)}
                className="w-full rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm"
              />
            </div>
          </section>

          <section className="rounded-[2px] border border-solen-stone/30 bg-solen-white p-6 space-y-4">
            <h2 className="font-editorial text-xl text-solen-black">Category & Collections</h2>
            <div>
              <label className="block font-ui text-xs uppercase tracking-wider text-solen-grey mb-1">
                Category
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-[2px] border border-solen-stone/50 bg-white px-3 py-2 font-ui text-sm"
              >
                <option value="">Uncategorized</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="block font-ui text-xs uppercase tracking-wider text-solen-grey mb-2">
                Collections
              </span>
              {collections.length === 0 ? (
                <p className="font-ui text-xs text-solen-grey">No collections created yet.</p>
              ) : (
                <div className="space-y-1.5 max-h-48 overflow-y-auto">
                  {collections.map((col) => (
                    <label key={col.id} className="flex items-center gap-2 font-ui text-sm">
                      <input
                        type="checkbox"
                        checked={selectedCollections.includes(col.id)}
                        onChange={() => toggleCollection(col.id)}
                        className="h-4 w-4 accent-solen-black"
                      />
                      {col.name}
                    </label>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </form>
  )
}
