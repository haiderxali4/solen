'use client'

import { useEffect, useState, useCallback } from 'react'
import { StatCard } from '@/components/admin/stat-card'
import { Badge } from '@/components/ui/badge'
import { DollarSign, ShoppingBag, TrendingUp, Users, Clock } from 'lucide-react'

interface AnalyticsData {
  metrics: {
    paidRevenue: number
    pendingRevenue: number
    cancelledRevenue: number
    grossRevenue: number
    totalOrders: number
    pendingOrders: number
    completedOrders: number
    cancelledOrders: number
    averageOrderValue: number
    totalCustomers: number
    lowStockCount: number
    outOfStockCount: number
  }
  bestsellingProducts: Array<{ name: string; units: number; revenue: number }>
  bestsellingSizes: Array<{ size: string; units: number }>
  recentSales: Array<{
    id: string
    order_number: string
    email: string
    total: number
    order_status: string
    payment_status: string
    created_at: string
  }>
}

export default function AnalyticsPage() {
  const [range, setRange] = useState<'today' | '7d' | '30d' | '90d' | 'custom'>('30d')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)

  const loadAnalytics = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ range })
      if (range === 'custom' && from) params.set('from', from)
      if (range === 'custom' && to) params.set('to', to)
      const res = await fetch(`/api/admin/analytics?${params.toString()}`)
      const json = await res.json()
      if (res.ok) setData(json)
    } finally {
      setLoading(false)
    }
  }, [range, from, to])

  useEffect(() => {
    loadAnalytics()
  }, [loadAnalytics])

  const m = data?.metrics

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl font-light text-solen-black">
            Analytics & Reports
          </h1>
          <p className="mt-1 font-ui text-sm text-solen-grey">
            Database-backed revenue, order status breakdown, and bestselling footwear sizes.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {(['today', '7d', '30d', '90d', 'custom'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={`rounded-[2px] border px-3 py-1.5 font-ui text-xs uppercase tracking-wider ${
                range === r
                  ? 'border-solen-black bg-solen-black text-white'
                  : 'border-solen-stone/50 bg-white text-solen-charcoal'
              }`}
            >
              {r === 'today' ? 'Today' : r === 'custom' ? 'Custom' : `Last ${r}`}
            </button>
          ))}
          {range === 'custom' && (
            <>
              <input
                type="date"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="rounded border border-solen-stone/50 bg-white px-2 py-1 font-ui text-xs"
              />
              <input
                type="date"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="rounded border border-solen-stone/50 bg-white px-2 py-1 font-ui text-xs"
              />
            </>
          )}
        </div>
      </div>

      {loading || !m ? (
        <p className="font-ui text-sm text-solen-grey">Calculating analytics…</p>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard
              title="Paid Revenue"
              value={`PKR ${m.paidRevenue.toLocaleString()}`}
              icon={DollarSign}
              description={`Pending: PKR ${m.pendingRevenue.toLocaleString()}`}
            />
            <StatCard
              title="Total Orders"
              value={m.totalOrders}
              icon={ShoppingBag}
              description={`Completed: ${m.completedOrders} · Cancelled: ${m.cancelledOrders}`}
            />
            <StatCard
              title="Pending Orders"
              value={m.pendingOrders}
              icon={Clock}
            />
            <StatCard
              title="Avg Order Value"
              value={`PKR ${m.averageOrderValue.toLocaleString()}`}
              icon={TrendingUp}
            />
            <StatCard title="Customers" value={m.totalCustomers} icon={Users} />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-[2px] border border-solen-stone/30 bg-solen-white p-6 space-y-3">
              <h2 className="font-editorial text-xl text-solen-black">Bestselling Products</h2>
              {(data?.bestsellingProducts ?? []).length === 0 ? (
                <p className="font-ui text-xs text-solen-grey">No sales in selected period.</p>
              ) : (
                <div className="divide-y divide-solen-stone/15 font-ui text-sm">
                  {data.bestsellingProducts.map((p) => (
                    <div key={p.name} className="flex justify-between py-2.5">
                      <span>{p.name}</span>
                      <span className="text-xs text-solen-grey">
                        {p.units} pairs · PKR {p.revenue.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-[2px] border border-solen-stone/30 bg-solen-white p-6 space-y-3">
              <h2 className="font-editorial text-xl text-solen-black">Bestselling Sizes</h2>
              {(data?.bestsellingSizes ?? []).length === 0 ? (
                <p className="font-ui text-xs text-solen-grey">No size data in selected period.</p>
              ) : (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 font-ui text-sm">
                  {data.bestsellingSizes.map((s) => (
                    <div
                      key={s.size}
                      className="rounded border border-solen-stone/25 p-3 text-center"
                    >
                      <p className="font-medium text-solen-black">{s.size}</p>
                      <p className="text-xs text-solen-grey">{s.units} sold</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="rounded-[2px] border border-solen-stone/30 bg-solen-white p-6 space-y-3">
            <h2 className="font-editorial text-xl text-solen-black">Recent Sales</h2>
            {(data?.recentSales ?? []).length === 0 ? (
              <p className="font-ui text-xs text-solen-grey">No orders in selected period.</p>
            ) : (
              <div className="divide-y divide-solen-stone/15 font-ui text-sm">
                {data.recentSales.map((s) => (
                  <div key={s.id} className="flex items-center justify-between py-2.5">
                    <div>
                      <span className="font-medium">{s.order_number}</span>
                      <span className="ml-2 text-xs text-solen-grey">{s.email}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span>PKR {Number(s.total).toLocaleString()}</span>
                      <Badge variant={s.payment_status === 'paid' ? 'success' : 'warning'}>
                        {s.payment_status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
