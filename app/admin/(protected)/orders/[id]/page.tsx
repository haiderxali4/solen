'use client'

import { useEffect, useState, useCallback } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Printer } from 'lucide-react'

interface OrderDetail {
  id: string
  order_number: string
  email: string
  subtotal: number
  shipping_cost: number
  tax: number
  discount: number
  total: number
  payment_method: string | null
  payment_status: string
  order_status: string
  tracking_number: string | null
  internal_notes: string | null
  shipping_address: Record<string, string> | null
  created_at: string
  items: Array<{
    id: string
    product_name: string
    product_sku: string | null
    size: string | null
    quantity: number
    unit_price: number
    subtotal: number
  }>
}

interface HistoryRow {
  id: string
  previous_status: string | null
  new_status: string
  note: string | null
  created_at: string
}

export default function OrderDetailPage() {
  const params = useParams<{ id: string }>()
  const id = params.id

  const [order, setOrder] = useState<OrderDetail | null>(null)
  const [history, setHistory] = useState<HistoryRow[]>([])
  const [loading, setLoading] = useState(true)
  const [status, setStatus] = useState('')
  const [tracking, setTracking] = useState('')
  const [notes, setNotes] = useState('')
  const [statusNote, setStatusNote] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  const loadOrder = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/admin/orders/${id}`)
      const json = await res.json()
      if (res.ok && json.order) {
        setOrder(json.order)
        setHistory(json.history ?? [])
        setStatus(json.order.order_status)
        setTracking(json.order.tracking_number ?? '')
        setNotes(json.order.internal_notes ?? '')
      }
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    loadOrder()
  }, [loadOrder])

  async function handleSave(confirmCodPaid = false) {
    if (!order) return
    setSaving(true)
    setMessage(null)
    try {
      const res = await fetch(`/api/admin/orders/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          order_status: status,
          tracking_number: tracking.trim() || null,
          internal_notes: notes.trim() || null,
          note: statusNote.trim() || undefined,
          confirm_manual_cod_payment: confirmCodPaid || undefined,
        }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Update failed')
      setStatusNote('')
      setMessage('Order updated successfully.')
      loadOrder()
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Update failed')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="p-8 font-ui text-sm text-solen-grey">Loading order…</div>
  if (!order) return <div className="p-8 font-ui text-sm text-red-700">Order not found.</div>

  const addr = order.shipping_address ?? {}

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div>
          <Link
            href="/admin/orders"
            className="font-ui text-xs uppercase tracking-wider text-solen-grey hover:text-solen-black"
          >
            ← Back to Orders
          </Link>
          <h1 className="mt-1 font-editorial text-3xl font-light text-solen-black">
            Order {order.order_number}
          </h1>
          <p className="font-ui text-xs text-solen-grey">
            Placed {new Date(order.created_at).toLocaleString()} · {order.email}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant={order.payment_status === 'paid' ? 'success' : 'warning'}>
            Payment: {order.payment_status}
          </Badge>
          <Button type="button" variant="secondary" size="sm" onClick={() => window.print()}>
            <Printer size={14} />
            Print Invoice
          </Button>
        </div>
      </div>

      {message && (
        <div className="rounded border border-solen-stone/50 bg-solen-white px-4 py-2.5 font-ui text-sm print:hidden">
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-6">
          {/* Items & Invoice Summary */}
          <section className="rounded-[2px] border border-solen-stone/30 bg-solen-white p-6 space-y-4">
            <h2 className="font-editorial text-xl text-solen-black">Items</h2>
            <div className="divide-y divide-solen-stone/15">
              {(order.items ?? []).map((item) => (
                <div key={item.id} className="flex items-center justify-between py-3 font-ui text-sm">
                  <div>
                    <p className="font-medium text-solen-black">{item.product_name}</p>
                    <p className="text-xs text-solen-grey">
                      {item.size ? `Size ${item.size} · ` : ''}SKU: {item.product_sku || '-'} · Qty:{' '}
                      {item.quantity}
                    </p>
                  </div>
                  <p className="font-medium">PKR {Number(item.subtotal || 0).toLocaleString()}</p>
                </div>
              ))}
            </div>
            <div className="border-t border-solen-stone/20 pt-4 space-y-1.5 font-ui text-sm">
              <div className="flex justify-between text-solen-grey">
                <span>Subtotal</span>
                <span>PKR {Number(order.subtotal || 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-solen-grey">
                <span>Discount</span>
                <span>- PKR {Number(order.discount || 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-solen-grey">
                <span>Shipping</span>
                <span>PKR {Number(order.shipping_cost || 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between font-semibold text-solen-black pt-2 border-t border-solen-stone/20">
                <span>Total</span>
                <span>PKR {Number(order.total || 0).toLocaleString()}</span>
              </div>
            </div>
          </section>

          {/* Status History */}
          <section className="rounded-[2px] border border-solen-stone/30 bg-solen-white p-6 space-y-3 print:hidden">
            <h2 className="font-editorial text-xl text-solen-black">Status Audit History</h2>
            {history.length === 0 ? (
              <p className="font-ui text-xs text-solen-grey">No status transitions recorded yet.</p>
            ) : (
              <div className="space-y-2 font-ui text-xs">
                {history.map((h) => (
                  <div key={h.id} className="flex justify-between border-b border-solen-stone/15 pb-2">
                    <span>
                      {h.previous_status || 'new'} → <strong>{h.new_status}</strong>
                      {h.note ? ` — ${h.note}` : ''}
                    </span>
                    <span className="text-solen-grey">
                      {new Date(h.created_at).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right Controls */}
        <div className="lg:col-span-4 space-y-6 print:hidden">
          <section className="rounded-[2px] border border-solen-stone/30 bg-solen-white p-6 space-y-4">
            <h2 className="font-editorial text-xl text-solen-black">Fulfilment & Tracking</h2>
            <div>
              <label className="block font-ui text-xs uppercase tracking-wider text-solen-grey mb-1">
                Order Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-[2px] border border-solen-stone/50 bg-white px-3 py-2 font-ui text-sm"
              >
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="processing">Processing</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled (Restores Stock)</option>
                <option value="refunded">Refunded (Restores Stock)</option>
              </select>
            </div>
            <div>
              <label className="block font-ui text-xs uppercase tracking-wider text-solen-grey mb-1">
                Status Change Note
              </label>
              <input
                value={statusNote}
                onChange={(e) => setStatusNote(e.target.value)}
                placeholder="Optional audit note"
                className="w-full rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm"
              />
            </div>
            <div>
              <label className="block font-ui text-xs uppercase tracking-wider text-solen-grey mb-1">
                Tracking Number
              </label>
              <input
                value={tracking}
                onChange={(e) => setTracking(e.target.value)}
                placeholder="Courier tracking ID"
                className="w-full rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm"
              />
            </div>
            <div>
              <label className="block font-ui text-xs uppercase tracking-wider text-solen-grey mb-1">
                Internal Notes
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm"
              />
            </div>
            <Button
              type="button"
              variant="primary"
              size="md"
              disabled={saving}
              onClick={() => handleSave(false)}
              className="w-full"
            >
              {saving ? 'Updating…' : 'Update Order'}
            </Button>

            {order.payment_method === 'cod' && order.payment_status !== 'paid' && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={saving}
                onClick={() => {
                  if (window.confirm('Confirm Cash on Delivery payment has been collected?')) {
                    handleSave(true)
                  }
                }}
                className="w-full"
              >
                Confirm COD Payment Collected
              </Button>
            )}
          </section>

          <section className="rounded-[2px] border border-solen-stone/30 bg-solen-white p-6 space-y-2 font-ui text-xs">
            <h2 className="font-editorial text-lg text-solen-black">Shipping Address</h2>
            <p className="font-medium text-solen-black">{addr.full_name || '-'}</p>
            <p className="text-solen-charcoal">{addr.address_line_1 || addr.address_line1 || '-'}</p>
            <p className="text-solen-charcoal">
              {[addr.city, addr.state, addr.postal_code].filter(Boolean).join(', ')}
            </p>
            <p className="text-solen-grey">{addr.phone || '-'}</p>
          </section>
        </div>
      </div>
    </div>
  )
}
