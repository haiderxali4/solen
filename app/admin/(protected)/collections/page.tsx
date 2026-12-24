'use client'

import { useEffect, useState, useCallback } from 'react'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { slugify } from '@/lib/utils/format'
import { Plus, Pencil, Trash2, Upload } from 'lucide-react'

interface CollectionRow {
  id: string
  name: string
  slug: string
  description: string | null
  hero_image_url: string | null
  is_active: boolean
  is_featured: boolean
  sort_order: number | null
  links?: { product_id: string }[]
}

interface ProductOption {
  id: string
  name: string
}

export default function CollectionsAdminPage() {
  const [collections, setCollections] = useState<CollectionRow[]>([])
  const [products, setProducts] = useState<ProductOption[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<CollectionRow | null>(null)
  const [formOpen, setFormOpen] = useState(false)

  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [description, setDescription] = useState('')
  const [heroImageUrl, setHeroImageUrl] = useState('')
  const [sortOrder, setSortOrder] = useState(0)
  const [isActive, setIsActive] = useState(true)
  const [isFeatured, setIsFeatured] = useState(false)
  const [selectedProducts, setSelectedProducts] = useState<string[]>([])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [colRes, prodRes] = await Promise.all([
        fetch('/api/admin/collections'),
        fetch('/api/admin/products?limit=100'),
      ])
      const colJson = await colRes.json()
      const prodJson = await prodRes.json()
      setCollections(colJson.collections ?? [])
      setProducts(prodJson.products ?? [])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  function openNew() {
    setEditing(null)
    setName('')
    setSlug('')
    setDescription('')
    setHeroImageUrl('')
    setSortOrder(collections.length)
    setIsActive(true)
    setIsFeatured(false)
    setSelectedProducts([])
    setError(null)
    setFormOpen(true)
  }

  function openEdit(c: CollectionRow) {
    setEditing(c)
    setName(c.name)
    setSlug(c.slug)
    setDescription(c.description ?? '')
    setHeroImageUrl(c.hero_image_url ?? '')
    setSortOrder(c.sort_order ?? 0)
    setIsActive(c.is_active)
    setIsFeatured(c.is_featured)
    setSelectedProducts((c.links ?? []).map((l) => l.product_id))
    setError(null)
    setFormOpen(true)
  }

  async function handleCoverUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const fd = new FormData()
    fd.append('file', file)
    fd.append('folder', 'collections')
    const res = await fetch('/api/admin/upload', { method: 'POST', body: fd })
    const json = await res.json()
    if (res.ok) setHeroImageUrl(json.url)
    else setError(json.error || 'Upload failed')
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    try {
      const payload = {
        name: name.trim(),
        slug: slug.trim() || slugify(name),
        description: description.trim() || null,
        hero_image_url: heroImageUrl.trim() || null,
        sort_order: Number(sortOrder || 0),
        is_active: isActive,
        is_featured: isFeatured,
        product_ids: selectedProducts,
      }
      const res = await fetch(
        editing ? `/api/admin/collections/${editing.id}` : '/api/admin/collections',
        {
          method: editing ? 'PATCH' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      )
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Failed to save collection')
      setFormOpen(false)
      loadData()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string, colName: string) {
    if (!window.confirm(`Delete collection "${colName}"?`)) return
    const res = await fetch(`/api/admin/collections/${id}`, { method: 'DELETE' })
    if (res.ok) loadData()
  }

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-editorial text-3xl font-light text-solen-black">Collections</h1>
          <p className="mt-1 font-ui text-sm text-solen-grey">
            Organize footwear into curated collections, order them, and assign products.
          </p>
        </div>
        <Button variant="primary" size="md" onClick={openNew}>
          <Plus size={16} />
          New Collection
        </Button>
      </div>

      {formOpen && (
        <form
          onSubmit={handleSave}
          className="rounded-[2px] border border-solen-stone/40 bg-solen-white p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-xl text-solen-black">
              {editing ? `Edit ${editing.name}` : 'Create Collection'}
            </h2>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="font-ui text-xs uppercase tracking-wider text-solen-grey hover:text-solen-black"
            >
              Cancel
            </button>
          </div>
          {error && <p className="font-ui text-xs text-red-700">{error}</p>}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block font-ui text-xs uppercase tracking-wider text-solen-grey mb-1">
                Name *
              </label>
              <input
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  if (!editing) setSlug(slugify(e.target.value))
                }}
                className="w-full rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm"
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
                className="w-full rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm"
              />
            </div>
            <div>
              <label className="block font-ui text-xs uppercase tracking-wider text-solen-grey mb-1">
                Display Order
              </label>
              <input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(parseInt(e.target.value || '0', 10))}
                className="w-full rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block font-ui text-xs uppercase tracking-wider text-solen-grey mb-1">
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              value={heroImageUrl}
              onChange={(e) => setHeroImageUrl(e.target.value)}
              placeholder="Cover image URL"
              className="flex-1 min-w-[240px] rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm"
            />
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-[2px] border border-solen-black px-3 py-2 font-ui text-xs uppercase tracking-wider">
              <Upload size={14} />
              Upload Cover
              <input type="file" accept="image/*" className="sr-only" onChange={handleCoverUpload} />
            </label>
          </div>

          <div className="flex gap-6">
            <label className="flex items-center gap-2 font-ui text-sm">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 accent-solen-black"
              />
              Published
            </label>
            <label className="flex items-center gap-2 font-ui text-sm">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="h-4 w-4 accent-solen-black"
              />
              Featured on Homepage
            </label>
          </div>

          <div>
            <span className="block font-ui text-xs uppercase tracking-wider text-solen-grey mb-2">
              Assign Products ({selectedProducts.length} selected)
            </span>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3 max-h-40 overflow-y-auto rounded border border-solen-stone/30 p-3">
              {products.map((p) => (
                <label key={p.id} className="flex items-center gap-2 font-ui text-xs">
                  <input
                    type="checkbox"
                    checked={selectedProducts.includes(p.id)}
                    onChange={() =>
                      setSelectedProducts((prev) =>
                        prev.includes(p.id) ? prev.filter((id) => id !== p.id) : [...prev, p.id]
                      )
                    }
                    className="h-3.5 w-3.5 accent-solen-black"
                  />
                  <span className="truncate">{p.name}</span>
                </label>
              ))}
            </div>
          </div>

          <Button type="submit" variant="primary" size="md" disabled={saving}>
            {saving ? 'Saving…' : editing ? 'Update Collection' : 'Create Collection'}
          </Button>
        </form>
      )}

      <div className="overflow-x-auto rounded-[2px] border border-solen-stone/30 bg-solen-white">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-solen-stone/30 font-ui text-[11px] uppercase tracking-wider text-solen-grey">
              <th className="p-4">Collection</th>
              <th className="p-4">Order</th>
              <th className="p-4">Products</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-solen-stone/15 font-ui text-sm">
            {loading ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-solen-grey">
                  Loading collections…
                </td>
              </tr>
            ) : collections.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-solen-grey">
                  No collections yet.
                </td>
              </tr>
            ) : (
              collections.map((c) => (
                <tr key={c.id} className="hover:bg-solen-off-white/40">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      {c.hero_image_url ? (
                        <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded border border-solen-stone/20">
                          <Image src={c.hero_image_url} alt={c.name} fill className="object-cover" sizes="40px" />
                        </div>
                      ) : (
                        <div className="h-10 w-10 shrink-0 rounded bg-solen-stone/25" />
                      )}
                      <div>
                        <p className="font-medium text-solen-black">{c.name}</p>
                        <p className="text-xs text-solen-grey">/{c.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-xs">{c.sort_order ?? 0}</td>
                  <td className="p-4 text-xs">{c.links?.length ?? 0} shoes</td>
                  <td className="p-4">
                    <div className="flex gap-1.5">
                      <Badge variant={c.is_active ? 'success' : 'default'}>
                        {c.is_active ? 'Published' : 'Hidden'}
                      </Badge>
                      {c.is_featured && <Badge variant="warning">Featured</Badge>}
                    </div>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(c)}
                        className="p-1.5 text-solen-charcoal hover:text-solen-black"
                        title="Edit"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(c.id, c.name)}
                        className="p-1.5 text-red-600 hover:text-red-800"
                        title="Delete"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
