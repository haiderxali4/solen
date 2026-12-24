'use client'

import { useEffect, useState, useCallback } from 'react'
import { StatCard } from '@/components/admin/stat-card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Package, Boxes, AlertTriangle, XCircle, DollarSign } from 'lucide-react'

interface VariantRow {
  id: string
  size: string | null
  sku: string | null
  stock_quantity: number
  is_active: boolean
}

interface ProductInventoryRow {
  id: string
  name: string
  sku: string | null
  price: number
  stock_quantity: number
  variants: VariantRow[]
}

interface MovementRow {
  id: string
  size: string | null
  previous_quantity: number
  new_quantity: number
  delta: number
  reason: string
  created_at: string
  product: { name: string } | null
}

export default function InventoryPage() {
  const [summary, setSummary] = useState({
    totalProducts: 0,
    totalUnits: 0,
    outOfStockSizes: 0,
    lowStockSizes: 0,
    inventoryValue: 0,
  })
  const [products, setProducts] = useState<ProductInventoryRow[]>([])
  const [movements, setMovements] = useState<MovementRow[]>([])
  const [loading, setLoading] = useState(true)
  const [adjustingId, setAdjustingId] = useState<string | null>(null)
  const [reason, setReason] = useState('Manual stock count adjustment')
  const [qtyInputs, setQtyInputs] = useState<Record<string, number>>({})
  const [feedback, setFeedback] = useState<string | null>(null)

  const loadInventory = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/inventory')
      const json = await res.json()
      if (res.ok) {
        setSummary(json.summary)
        setProducts(json.products ?? [])
        setMovements(json.movements ?? [])
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadInventory()
  }, [loadInventory])

  async function applyAdjustment(
    productId: string,
    variantId: string | null,
    mode: 'increase' | 'decrease' | 'set',
    quantity: number
  ) {
    const key = variantId || productId
    setAdjustingId(key)
    setFeedback(null)
    try {
      const res = await fetch('/api/admin/inventory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product_id: productId,
          variant_id: variantId,
          mode,
          quantity,
          reason: reason.trim() || 'Manual adjustment',
        }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Adjustment failed')
      setFeedback(`Stock updated: ${json.previous_quantity} → ${json.new_quantity}`)
      loadInventory()
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Adjustment failed')
    } finally {
      setAdjustingId(null)
    }
  }

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="font-editorial text-3xl font-light text-solen-black">
          Inventory Control Center
        </h1>
        <p className="mt-1 font-ui text-sm text-solen-grey">
          Real-time stock across all footwear and individual EU sizes with movement audit trail.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard title="Products" value={summary.totalProducts} icon={Package} />
        <StatCard title="Available Units" value={summary.totalUnits} icon={Boxes} />
        <StatCard title="Low Stock Sizes" value={summary.lowStockSizes} icon={AlertTriangle} />
        <StatCard title="Out of Stock Sizes" value={summary.outOfStockSizes} icon={XCircle} />
        <StatCard
          title="Inventory Value"
          value={`PKR ${summary.inventoryValue.toLocaleString()}`}
          icon={DollarSign}
        />
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-[2px] border border-solen-stone/30 bg-solen-white p-4">
        <label className="font-ui text-xs uppercase tracking-wider text-solen-grey">
          Adjustment Reason:
        </label>
        <input
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="flex-1 min-w-[220px] rounded-[2px] border border-solen-stone/50 px-3 py-1.5 font-ui text-sm"
        />
        {feedback && <span className="font-ui text-xs text-emerald-700">{feedback}</span>}
      </div>

      {/* Product & Size Stock Matrix */}
      <div className="space-y-4">
        {loading ? (
          <p className="font-ui text-sm text-solen-grey">Loading inventory…</p>
        ) : products.length === 0 ? (
          <p className="font-ui text-sm text-solen-grey">No products in inventory.</p>
        ) : (
          products.map((p) => {
            const activeVariants = (p.variants ?? []).filter((v) => v.is_active)
            return (
              <div
                key={p.id}
                className="rounded-[2px] border border-solen-stone/30 bg-solen-white p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-solen-stone/20 pb-3">
                  <div>
                    <h2 className="font-editorial text-xl text-solen-black">{p.name}</h2>
                    <p className="font-ui text-xs text-solen-grey">SKU: {p.sku || '-'}</p>
                  </div>
                  <Badge variant={p.stock_quantity === 0 ? 'destructive' : p.stock_quantity < 5 ? 'warning' : 'success'}>
                    Total: {p.stock_quantity} units
                  </Badge>
                </div>

                {activeVariants.length === 0 ? (
                  <div className="flex items-center gap-3 font-ui text-sm">
                    <span>Product Stock: {p.stock_quantity}</span>
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={adjustingId === p.id}
                      onClick={() => applyAdjustment(p.id, null, 'increase', 1)}
                    >
                      +1
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={adjustingId === p.id || p.stock_quantity === 0}
                      onClick={() => applyAdjustment(p.id, null, 'decrease', 1)}
                    >
                      -1
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {activeVariants.map((v) => {
                      const badge =
                        v.stock_quantity === 0
                          ? { label: 'Out', variant: 'destructive' as const }
                          : v.stock_quantity <= 3
                            ? { label: 'Low', variant: 'warning' as const }
                            : { label: 'OK', variant: 'success' as const }
                      const inputVal = qtyInputs[v.id] ?? v.stock_quantity

                      return (
                        <div
                          key={v.id}
                          className="flex items-center justify-between gap-2 rounded border border-solen-stone/25 px-3 py-2"
                        >
                          <div>
                            <span className="font-ui text-xs font-semibold text-solen-black">
                              EU {v.size || '-'}
                            </span>
                            <div className="mt-0.5 flex items-center gap-1.5">
                              <span className="font-ui text-xs text-solen-grey">
                                {v.stock_quantity}
                              </span>
                              <Badge variant={badge.variant}>{badge.label}</Badge>
                            </div>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={adjustingId === v.id || v.stock_quantity === 0}
                              onClick={() => applyAdjustment(p.id, v.id, 'decrease', 1)}
                              className="h-7 w-7 rounded border border-solen-stone/50 font-ui text-xs hover:border-solen-black disabled:opacity-40"
                            >
                              -1
                            </button>
                            <button
                              type="button"
                              disabled={adjustingId === v.id}
                              onClick={() => applyAdjustment(p.id, v.id, 'increase', 1)}
                              className="h-7 w-7 rounded border border-solen-stone/50 font-ui text-xs hover:border-solen-black disabled:opacity-40"
                            >
                              +1
                            </button>
                            <input
                              type="number"
                              min={0}
                              value={inputVal}
                              onChange={(e) =>
                                setQtyInputs((prev) => ({
                                  ...prev,
                                  [v.id]: Math.max(0, parseInt(e.target.value || '0', 10)),
                                }))
                              }
                              className="h-7 w-14 rounded border border-solen-stone/50 px-1.5 font-ui text-xs"
                            />
                            <Button
                              type="button"
                              size="sm"
                              variant="primary"
                              disabled={adjustingId === v.id}
                              onClick={() => applyAdjustment(p.id, v.id, 'set', inputVal)}
                              className="h-7 px-2 text-[10px]"
                            >
                              Set
                            </Button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>

      {/* Recent Stock Movements */}
      <div className="rounded-[2px] border border-solen-stone/30 bg-solen-white p-6 space-y-4">
        <h2 className="font-editorial text-xl text-solen-black">Recent Inventory Movements</h2>
        {movements.length === 0 ? (
          <p className="font-ui text-sm text-solen-grey">No stock movements recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse font-ui text-xs">
              <thead>
                <tr className="border-b border-solen-stone/30 uppercase tracking-wider text-solen-grey">
                  <th className="py-2 pr-3">Product</th>
                  <th className="py-2 pr-3">Size</th>
                  <th className="py-2 pr-3">Change</th>
                  <th className="py-2 pr-3">Reason</th>
                  <th className="py-2">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-solen-stone/15">
                {movements.map((m) => (
                  <tr key={m.id}>
                    <td className="py-2.5 pr-3 font-medium text-solen-black">
                      {m.product?.name || '-'}
                    </td>
                    <td className="py-2.5 pr-3">{m.size ? `EU ${m.size}` : '-'}</td>
                    <td className="py-2.5 pr-3">
                      {m.previous_quantity} → <strong>{m.new_quantity}</strong> (
                      {m.delta >= 0 ? `+${m.delta}` : m.delta})
                    </td>
                    <td className="py-2.5 pr-3 text-solen-charcoal">{m.reason}</td>
                    <td className="py-2.5 text-solen-grey">
                      {new Date(m.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
