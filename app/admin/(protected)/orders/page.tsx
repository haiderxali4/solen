'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Search } from 'lucide-react'

interface OrderRow {
  id: string
  order_number: string
  email: string
  total: number
  payment_method: string | null
  payment_status: string
  order_status: string
  tracking_number: string | null
  created_at: string
  items?: { product_name: string; size: string | null; quantity: number }[]
}

export default function OrdersListPage() {
  const [orders, setOrders] = useState<OrderRow[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('')
  const [dateFilter, setDateFilter] = useState('')

  const loadOrders = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      if (status) params.set('status', status)
      if (paymentMethod) params.set('payment_method', paymentMethod)
      if (dateFilter) params.set('date', dateFilter)
      const res = await fetch(`/api/admin/orders?${params.toString()}`)
      const json = await res.json()
      if (res.ok) setOrders(json.orders ?? [])
    } finally {
      setLoading(false)
    }
  }, [search, status, paymentMethod, dateFilter])

  useEffect(() => {
    loadOrders()
  }, [loadOrders])

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="font-editorial text-3xl font-light text-solen-black">Orders</h1>
        <p className="mt-1 font-ui text-sm text-solen-grey">
          Search, filter, fulfill, and audit customer orders.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-solen-grey" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Order #, email, or tracking…"
            className="w-full rounded-[2px] border border-solen-stone/50 bg-white pl-9 pr-3 py-2 font-ui text-sm"
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-[2px] border border-solen-stone/50 bg-white px-3 py-2 font-ui text-sm"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="processing">Processing</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
          <option value="refunded">Refunded</option>
        </select>
        <select
          value={paymentMethod}
          onChange={(e) => setPaymentMethod(e.target.value)}
          className="rounded-[2px] border border-solen-stone/50 bg-white px-3 py-2 font-ui text-sm"
        >
          <option value="">All Payments</option>
          <option value="cod">Cash on Delivery</option>
          <option value="safepay">Safepay</option>
        </select>
        <select
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="rounded-[2px] border border-solen-stone/50 bg-white px-3 py-2 font-ui text-sm"
        >
          <option value="">All Time</option>
          <option value="today">Today</option>
          <option value="7d">Last 7 Days</option>
          <option value="30d">Last 30 Days</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-[2px] border border-solen-stone/30 bg-solen-white">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-solen-stone/30 font-ui text-[11px] uppercase tracking-wider text-solen-grey">
              <th className="p-4">Order #</th>
              <th className="p-4">Customer</th>
              <th className="p-4">Items / Sizes</th>
              <th className="p-4">Total</th>
              <th className="p-4">Payment</th>
              <th className="p-4">Fulfilment</th>
              <th className="p-4">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-solen-stone/15 font-ui text-sm">
            {loading ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-solen-grey">
                  Loading orders…
                </td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-solen-grey">
                  No orders match the current filters.
                </td>
              </tr>
            ) : (
              orders.map((o) => (
                <tr key={o.id} className="hover:bg-solen-off-white/40">
                  <td className="p-4 font-medium">
                    <Link href={`/admin/orders/${o.id}`} className="text-solen-black hover:underline">
                      {o.order_number}
                    </Link>
                  </td>
                  <td className="p-4 text-xs text-solen-charcoal">{o.email}</td>
                  <td className="p-4 text-xs text-solen-grey">
                    {(o.items ?? [])
                      .map((i) => `${i.product_name}${i.size ? ` (${i.size})` : ''} ×${i.quantity}`)
                      .join(', ') || '-'}
                  </td>
                  <td className="p-4 font-medium">PKR {Number(o.total || 0).toLocaleString()}</td>
                  <td className="p-4">
                    <div className="flex flex-col gap-1">
                      <span className="text-xs uppercase">{o.payment_method || '-'}</span>
                      <Badge variant={o.payment_status === 'paid' ? 'success' : 'warning'}>
                        {o.payment_status}
                      </Badge>
                    </div>
                  </td>
                  <td className="p-4">
                    <Badge
                      variant={
                        o.order_status === 'delivered'
                          ? 'success'
                          : o.order_status === 'cancelled' || o.order_status === 'refunded'
                            ? 'destructive'
                            : o.order_status === 'pending'
                              ? 'warning'
                              : 'default'
                      }
                    >
                      {o.order_status}
                    </Badge>
                  </td>
                  <td className="p-4 text-xs text-solen-grey">
                    {new Date(o.created_at).toLocaleDateString()}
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
