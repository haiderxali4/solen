'use client'

import { useEffect, useState, useCallback } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Search, X } from 'lucide-react'

interface CustomerRow {
  id: string
  full_name: string | null
  email: string | null
  phone: string | null
  is_suspended: boolean
  internal_notes: string | null
  created_at: string
  order_count: number
  total_spend: number
  recent_order_date: string | null
}

interface CustomerDetail {
  customer: CustomerRow
  orders: Array<{ id: string; order_number: string; total: number; order_status: string; created_at: string }>
  addresses: Array<{ id: string; label: string; address_line1: string; city: string; country: string }>
}

export default function CustomersListPage() {
  const [customers, setCustomers] = useState<CustomerRow[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<CustomerDetail | null>(null)
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)

  const loadCustomers = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      const res = await fetch(`/api/admin/customers?${params.toString()}`)
      const json = await res.json()
      if (res.ok) setCustomers(json.customers ?? [])
    } finally {
      setLoading(false)
    }
  }, [search])

  useEffect(() => {
    loadCustomers()
  }, [loadCustomers])

  async function openCustomer(id: string) {
    const res = await fetch(`/api/admin/customers/${id}`)
    const json = await res.json()
    if (res.ok) {
      setSelected(json)
      setNotes(json.customer?.internal_notes ?? '')
    }
  }

  async function updateCustomer(id: string, payload: { is_suspended?: boolean; internal_notes?: string }) {
    setSaving(true)
    try {
      const res = await fetch(`/api/admin/customers/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (res.ok) {
        await openCustomer(id)
        loadCustomers()
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="font-editorial text-3xl font-light text-solen-black">Customers</h1>
        <p className="mt-1 font-ui text-sm text-solen-grey">
          View customer profiles, order history, addresses, and account status.
        </p>
      </div>

      <div className="relative max-w-sm">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-solen-grey" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name or email…"
          className="w-full rounded-[2px] border border-solen-stone/50 bg-white pl-9 pr-3 py-2 font-ui text-sm"
        />
      </div>

      <div className="overflow-x-auto rounded-[2px] border border-solen-stone/30 bg-solen-white">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-solen-stone/30 font-ui text-[11px] uppercase tracking-wider text-solen-grey">
              <th className="p-4">Customer</th>
              <th className="p-4">Orders</th>
              <th className="p-4">Total Spend</th>
              <th className="p-4">Recent Order</th>
              <th className="p-4">Status</th>
              <th className="p-4">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-solen-stone/15 font-ui text-sm">
            {loading ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-solen-grey">
                  Loading customers…
                </td>
              </tr>
            ) : customers.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-solen-grey">
                  No customers found.
                </td>
              </tr>
            ) : (
              customers.map((c) => (
                <tr
                  key={c.id}
                  onClick={() => openCustomer(c.id)}
                  className="cursor-pointer hover:bg-solen-off-white/60"
                >
                  <td className="p-4">
                    <p className="font-medium text-solen-black">{c.full_name || c.email || '-'}</p>
                    <p className="text-xs text-solen-grey">{c.email}</p>
                  </td>
                  <td className="p-4">{c.order_count}</td>
                  <td className="p-4 font-medium">PKR {Number(c.total_spend || 0).toLocaleString()}</td>
                  <td className="p-4 text-xs text-solen-grey">
                    {c.recent_order_date ? new Date(c.recent_order_date).toLocaleDateString() : '-'}
                  </td>
                  <td className="p-4">
                    <Badge variant={c.is_suspended ? 'destructive' : 'success'}>
                      {c.is_suspended ? 'Suspended' : 'Active'}
                    </Badge>
                  </td>
                  <td className="p-4 text-xs text-solen-grey">
                    {new Date(c.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Customer Detail Drawer */}
      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end bg-solen-black/40">
          <div className="h-full w-full max-w-lg overflow-y-auto bg-solen-off-white p-6 shadow-2xl space-y-6">
            <div className="flex items-start justify-between border-b border-solen-stone/30 pb-4">
              <div>
                <h2 className="font-editorial text-2xl text-solen-black">
                  {selected.customer.full_name || selected.customer.email}
                </h2>
                <p className="font-ui text-xs text-solen-grey">{selected.customer.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1 text-solen-charcoal hover:text-solen-black"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex items-center justify-between rounded bg-white p-4 border border-solen-stone/25">
              <span className="font-ui text-xs uppercase tracking-wider text-solen-grey">
                Account Status
              </span>
              <Button
                size="sm"
                variant={selected.customer.is_suspended ? 'primary' : 'secondary'}
                disabled={saving}
                onClick={() => {
                  const next = !selected.customer.is_suspended
                  if (
                    window.confirm(
                      next
                        ? 'Suspend this customer account?'
                        : 'Reactivate this customer account?'
                    )
                  ) {
                    updateCustomer(selected.customer.id, { is_suspended: next })
                  }
                }}
              >
                {selected.customer.is_suspended ? 'Reactivate Account' : 'Suspend Account'}
              </Button>
            </div>

            <div className="space-y-2 rounded bg-white p-4 border border-solen-stone/25">
              <label className="block font-ui text-xs uppercase tracking-wider text-solen-grey">
                Internal Notes
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded border border-solen-stone/40 p-2 font-ui text-sm"
              />
              <Button
                size="sm"
                variant="primary"
                disabled={saving}
                onClick={() => updateCustomer(selected.customer.id, { internal_notes: notes })}
              >
                Save Notes
              </Button>
            </div>

            <div className="space-y-2 rounded bg-white p-4 border border-solen-stone/25">
              <h3 className="font-ui text-xs uppercase tracking-wider text-solen-grey">
                Order History ({selected.orders.length})
              </h3>
              {selected.orders.length === 0 ? (
                <p className="font-ui text-xs text-solen-grey">No orders yet.</p>
              ) : (
                <div className="divide-y divide-solen-stone/15 font-ui text-xs">
                  {selected.orders.map((o) => (
                    <div key={o.id} className="flex justify-between py-2">
                      <span>{o.order_number}</span>
                      <span>PKR {Number(o.total).toLocaleString()}</span>
                      <Badge variant="default">{o.order_status}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2 rounded bg-white p-4 border border-solen-stone/25">
              <h3 className="font-ui text-xs uppercase tracking-wider text-solen-grey">
                Saved Addresses ({selected.addresses.length})
              </h3>
              {selected.addresses.length === 0 ? (
                <p className="font-ui text-xs text-solen-grey">No saved addresses.</p>
              ) : (
                selected.addresses.map((a) => (
                  <div key={a.id} className="font-ui text-xs text-solen-charcoal border-b border-solen-stone/15 pb-2">
                    <strong>{a.label}</strong>: {a.address_line1}, {a.city}, {a.country}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
