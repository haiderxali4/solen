'use client'

import { useEffect, useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Plus, Trash2 } from 'lucide-react'

interface PromotionRow {
  id: string
  code: string
  name: string
  discount_type: 'percentage' | 'fixed'
  discount_value: number
  scope: string
  min_order_amount: number
  expires_at: string | null
  usage_limit: number | null
  usage_count: number
  is_active: boolean
}

export default function PromotionsPage() {
  const [promos, setPromos] = useState<PromotionRow[]>([])
  const [loading, setLoading] = useState(true)
  const [code, setCode] = useState('')
  const [name, setName] = useState('')
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>('percentage')
  const [discountValue, setDiscountValue] = useState('')
  const [minOrder, setMinOrder] = useState('0')
  const [usageLimit, setUsageLimit] = useState('')
  const [expiresAt, setExpiresAt] = useState('')
  const [error, setError] = useState<string | null>(null)

  const loadPromos = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/promotions')
      const json = await res.json()
      if (res.ok) setPromos(json.promotions ?? [])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadPromos()
  }, [loadPromos])

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    const res = await fetch('/api/admin/promotions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code,
        name,
        discount_type: discountType,
        discount_value: Number(discountValue),
        min_order_amount: Number(minOrder || 0),
        usage_limit: usageLimit ? Number(usageLimit) : null,
        expires_at: expiresAt ? new Date(expiresAt).toISOString() : null,
      }),
    })
    const json = await res.json()
    if (!res.ok) {
      setError(json.error || 'Failed to create promotion')
      return
    }
    setCode('')
    setName('')
    setDiscountValue('')
    setUsageLimit('')
    setExpiresAt('')
    loadPromos()
  }

  async function toggleActive(p: PromotionRow) {
    await fetch(`/api/admin/promotions/${p.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_active: !p.is_active }),
    })
    loadPromos()
  }

  async function handleDelete(id: string) {
    if (!window.confirm('Delete this promotion?')) return
    await fetch(`/api/admin/promotions/${id}`, { method: 'DELETE' })
    loadPromos()
  }

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="font-editorial text-3xl font-light text-solen-black">
          Promotions & Discounts
        </h1>
        <p className="mt-1 font-ui text-sm text-solen-grey">
          Create server-validated coupon codes, percentage/fixed discounts, and usage limits.
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="rounded-[2px] border border-solen-stone/30 bg-solen-white p-6 space-y-4"
      >
        <h2 className="font-editorial text-xl text-solen-black">Create Coupon Code</h2>
        {error && <p className="font-ui text-xs text-red-700">{error}</p>}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <input
            required
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="CODE (e.g. STEP15)"
            className="rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm uppercase"
          />
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Campaign Name"
            className="rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm"
          />
          <select
            value={discountType}
            onChange={(e) => setDiscountType(e.target.value as 'percentage' | 'fixed')}
            className="rounded-[2px] border border-solen-stone/50 bg-white px-3 py-2 font-ui text-sm"
          >
            <option value="percentage">Percentage (%)</option>
            <option value="fixed">Fixed (PKR)</option>
          </select>
          <input
            required
            type="number"
            min={1}
            value={discountValue}
            onChange={(e) => setDiscountValue(e.target.value)}
            placeholder="Value"
            className="rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm"
          />
          <input
            type="number"
            min={0}
            value={minOrder}
            onChange={(e) => setMinOrder(e.target.value)}
            placeholder="Min Order (PKR)"
            className="rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm"
          />
          <input
            type="date"
            value={expiresAt}
            onChange={(e) => setExpiresAt(e.target.value)}
            className="rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm"
          />
        </div>
        <Button type="submit" variant="primary" size="md">
          <Plus size={15} />
          Create Promotion
        </Button>
      </form>

      <div className="overflow-x-auto rounded-[2px] border border-solen-stone/30 bg-solen-white">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-solen-stone/30 font-ui text-[11px] uppercase tracking-wider text-solen-grey">
              <th className="p-4">Code</th>
              <th className="p-4">Campaign</th>
              <th className="p-4">Discount</th>
              <th className="p-4">Min Order</th>
              <th className="p-4">Usage</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-solen-stone/15 font-ui text-sm">
            {loading ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-solen-grey">
                  Loading promotions…
                </td>
              </tr>
            ) : promos.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-solen-grey">
                  No promotions created yet.
                </td>
              </tr>
            ) : (
              promos.map((p) => (
                <tr key={p.id}>
                  <td className="p-4 font-mono font-semibold">{p.code}</td>
                  <td className="p-4">{p.name}</td>
                  <td className="p-4">
                    {p.discount_type === 'percentage'
                      ? `${p.discount_value}%`
                      : `PKR ${Number(p.discount_value).toLocaleString()}`}
                  </td>
                  <td className="p-4">PKR {Number(p.min_order_amount || 0).toLocaleString()}</td>
                  <td className="p-4 text-xs">
                    {p.usage_count} / {p.usage_limit ?? '∞'}
                  </td>
                  <td className="p-4">
                    <button type="button" onClick={() => toggleActive(p)}>
                      <Badge variant={p.is_active ? 'success' : 'default'}>
                        {p.is_active ? 'Active' : 'Paused'}
                      </Badge>
                    </button>
                  </td>
                  <td className="p-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(p.id)}
                      className="p-1.5 text-red-600 hover:text-red-800"
                    >
                      <Trash2 size={15} />
                    </button>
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
