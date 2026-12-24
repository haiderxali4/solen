'use client'

import { useEffect, useState, useCallback } from 'react'
import { Badge } from '@/components/ui/badge'

interface LogRow {
  id: string
  actor_email: string | null
  actor_role: string | null
  action: string
  resource_type: string
  resource_id: string | null
  previous_value: Record<string, unknown> | null
  new_value: Record<string, unknown> | null
  created_at: string
}

export default function ActivityLogsPage() {
  const [logs, setLogs] = useState<LogRow[]>([])
  const [loading, setLoading] = useState(true)
  const [resourceFilter, setResourceFilter] = useState('')

  const loadLogs = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (resourceFilter) params.set('resource_type', resourceFilter)
      const res = await fetch(`/api/admin/logs?${params.toString()}`)
      const json = await res.json()
      if (res.ok) setLogs(json.logs ?? [])
    } finally {
      setLoading(false)
    }
  }, [resourceFilter])

  useEffect(() => {
    loadLogs()
  }, [loadLogs])

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl font-light text-solen-black">
            Activity Logs
          </h1>
          <p className="mt-1 font-ui text-sm text-solen-grey">
            Immutable audit trail of administrative actions across products, inventory, orders, and settings.
          </p>
        </div>
        <select
          value={resourceFilter}
          onChange={(e) => setResourceFilter(e.target.value)}
          className="rounded-[2px] border border-solen-stone/50 bg-white px-3 py-2 font-ui text-sm"
        >
          <option value="">All Resources</option>
          <option value="product">Products</option>
          <option value="product_variant">Sizes / Variants</option>
          <option value="collection">Collections</option>
          <option value="order">Orders</option>
          <option value="customer">Customers</option>
          <option value="storefront_content">Storefront</option>
          <option value="promotion">Promotions</option>
          <option value="admin_user">Administrators</option>
          <option value="settings">Settings</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-[2px] border border-solen-stone/30 bg-solen-white">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-solen-stone/30 font-ui text-[11px] uppercase tracking-wider text-solen-grey">
              <th className="p-4">Timestamp</th>
              <th className="p-4">Admin</th>
              <th className="p-4">Action</th>
              <th className="p-4">Resource</th>
              <th className="p-4">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-solen-stone/15 font-ui text-xs">
            {loading ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-solen-grey">
                  Loading audit logs…
                </td>
              </tr>
            ) : logs.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-solen-grey">
                  No activity recorded yet.
                </td>
              </tr>
            ) : (
              logs.map((l) => (
                <tr key={l.id}>
                  <td className="p-4 text-solen-grey whitespace-nowrap">
                    {new Date(l.created_at).toLocaleString()}
                  </td>
                  <td className="p-4">
                    <span className="font-medium text-solen-black">{l.actor_email || '-'}</span>
                    <span className="block text-[10px] text-solen-grey">{l.actor_role}</span>
                  </td>
                  <td className="p-4">
                    <Badge variant="default">{l.action}</Badge>
                  </td>
                  <td className="p-4">
                    {l.resource_type}
                    {l.resource_id ? (
                      <span className="block font-mono text-[10px] text-solen-grey">
                        {l.resource_id.slice(0, 14)}
                      </span>
                    ) : null}
                  </td>
                  <td className="p-4 max-w-xs truncate text-solen-charcoal">
                    {l.new_value ? JSON.stringify(l.new_value) : '-'}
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
