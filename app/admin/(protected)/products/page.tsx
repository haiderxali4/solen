'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Plus, Pencil, Copy, Archive, Trash2, Search } from 'lucide-react'

interface ProductRow {
  id: string
  name: string
  slug: string
  sku: string | null
  price: number
  sale_price: number | null
  stock_quantity: number
  status: string
  is_active: boolean
  category: { id: string; name: string } | null
  images: { url: string; is_primary: boolean }[]
  variants: { id: string; size: string; stock_quantity: number; is_active: boolean }[]
}

export default function ProductsListPage() {
  const [products, setProducts] = useState<ProductRow[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [error, setError] = useState<string | null>(null)

  const loadProducts = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      if (statusFilter) params.set('status', statusFilter)
      const res = await fetch(`/api/admin/products?${params.toString()}`)
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Failed to load products')
      setProducts(json.products ?? [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load products')
    } finally {
      setLoading(false)
    }
  }, [search, statusFilter])

  useEffect(() => {
    loadProducts()
  }, [loadProducts])

  async function handleDuplicate(id: string) {
    const res = await fetch('/api/admin/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ duplicateFromId: id }),
    })
    if (res.ok) loadProducts()
  }

  async function handleStatusChange(id: string, status: string) {
    const res = await fetch(`/api/admin/products/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    if (res.ok) loadProducts()
  }

  async function handleDelete(id: string, name: string) {
    if (!window.confirm(`Permanently delete "${name}"? This cannot be undone.`)) return
    const res = await fetch(`/api/admin/products/${id}`, { method: 'DELETE' })
    if (res.ok) loadProducts()
  }

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-editorial text-3xl font-light text-solen-black">Products</h1>
          <p className="mt-1 font-ui text-sm text-solen-grey">
            Manage footwear catalog, images, pricing, and EU 36–46 size inventory.
          </p>
        </div>
        <Button variant="primary" size="md" asChild>
          <Link href="/admin/products/new">
            <Plus size={16} />
            Add Product
          </Link>
        </Button>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-solen-grey" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, SKU, or slug…"
            className="w-full rounded-[2px] border border-solen-stone/50 bg-white pl-9 pr-3 py-2 font-ui text-sm text-solen-black focus:border-solen-black focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-[2px] border border-solen-stone/50 bg-white px-3 py-2 font-ui text-sm text-solen-black"
        >
          <option value="">All Statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="unpublished">Unpublished</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {error && (
        <div className="rounded border border-red-300 bg-red-50 px-4 py-3 font-ui text-sm text-red-800">
          {error}
        </div>
      )}

      <div className="overflow-x-auto rounded-[2px] border border-solen-stone/30 bg-solen-white">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-solen-stone/30 font-ui text-[11px] uppercase tracking-wider text-solen-grey">
              <th className="p-4">Product</th>
              <th className="p-4">SKU</th>
              <th className="p-4">Price</th>
              <th className="p-4">Stock</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-solen-stone/15 font-ui text-sm">
            {loading ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-solen-grey">
                  Loading products…
                </td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-solen-grey">
                  No products found.
                </td>
              </tr>
            ) : (
              products.map((p) => {
                const primaryImg =
                  p.images?.find((i) => i.is_primary)?.url || p.images?.[0]?.url
                const statusBadge =
                  p.status === 'published'
                    ? 'success'
                    : p.status === 'archived'
                      ? 'destructive'
                      : 'warning'

                return (
                  <tr key={p.id} className="hover:bg-solen-off-white/40">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="relative h-12 w-12 shrink-0 rounded-[2px] border border-solen-stone/20 bg-white">
                          {primaryImg && (
                            <Image
                              src={primaryImg}
                              alt={p.name}
                              fill
                              className="object-contain p-1"
                              sizes="48px"
                            />
                          )}
                        </div>
                        <div>
                          <Link
                            href={`/admin/products/${p.id}`}
                            className="font-medium text-solen-black hover:underline"
                          >
                            {p.name}
                          </Link>
                          <p className="text-xs text-solen-grey">{p.category?.name || 'Uncategorized'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-xs text-solen-charcoal">{p.sku || '-'}</td>
                    <td className="p-4">
                      <span className="font-medium">PKR {Number(p.price).toLocaleString()}</span>
                      {p.sale_price != null && (
                        <span className="block text-xs text-emerald-700">
                          Sale: PKR {Number(p.sale_price).toLocaleString()}
                        </span>
                      )}
                    </td>
                    <td className="p-4">
                      <Badge
                        variant={
                          p.stock_quantity === 0
                            ? 'destructive'
                            : p.stock_quantity < 5
                              ? 'warning'
                              : 'default'
                        }
                      >
                        {p.stock_quantity} units
                      </Badge>
                    </td>
                    <td className="p-4">
                      <Badge variant={statusBadge}>{p.status || (p.is_active ? 'published' : 'unpublished')}</Badge>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          href={`/admin/products/${p.id}`}
                          className="p-1.5 text-solen-charcoal hover:text-solen-black"
                          title="Edit"
                        >
                          <Pencil size={15} />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDuplicate(p.id)}
                          className="p-1.5 text-solen-charcoal hover:text-solen-black"
                          title="Duplicate"
                        >
                          <Copy size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleStatusChange(p.id, p.status === 'archived' ? 'published' : 'archived')
                          }
                          className="p-1.5 text-solen-charcoal hover:text-solen-black"
                          title={p.status === 'archived' ? 'Restore & Publish' : 'Archive'}
                        >
                          <Archive size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(p.id, p.name)}
                          className="p-1.5 text-red-600 hover:text-red-800"
                          title="Delete permanently"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
