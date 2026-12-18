'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { updateProfileAction } from '@/lib/actions/auth'
import { Button } from '@/components/ui/button'
import type { User } from '@supabase/supabase-js'
import type { Database } from '@/types/database'

type Profile = Database['public']['Tables']['profiles']['Row']
type Order = {
  id: string
  order_number: string
  created_at: string
  total: number
  order_status: string
}
type Address = Database['public']['Tables']['addresses']['Row']

interface AccountClientProps {
  user: User
  profile: Profile | null
  orders: Order[]
  addresses: Address[]
}

const STATUS_LABEL: Record<string, string> = {
  pending: 'Pending',
  processing: 'Processing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

const STATUS_COLOR: Record<string, string> = {
  pending: 'border border-solen-stone/50 bg-solen-off-white text-solen-charcoal',
  processing: 'border border-solen-charcoal/40 bg-solen-off-white text-solen-black',
  shipped: 'border border-solen-black bg-solen-off-white text-solen-black',
  delivered: 'bg-solen-black text-solen-off-white',
  cancelled: 'border border-solen-grey/40 bg-solen-off-white text-solen-grey',
}

export function AccountClient({ user, profile, orders, addresses }: AccountClientProps) {
  const router = useRouter()
  const [fullName, setFullName] = React.useState(profile?.full_name ?? '')
  const [phone, setPhone] = React.useState(profile?.phone ?? '')
  const [saving, setSaving] = React.useState(false)
  const [saveMsg, setSaveMsg] = React.useState<string | null>(null)

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setSaveMsg(null)
    const result = await updateProfileAction({ full_name: fullName, phone })
    setSaving(false)
    setSaveMsg(result.error ? result.error : 'Profile updated')
    setTimeout(() => setSaveMsg(null), 3000)
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="font-editorial text-3xl text-solen-black">My Account</h1>
        <Button variant="ghost" size="sm" onClick={handleSignOut}>
          Sign Out
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        {/* Profile */}
        <section className="rounded-[2px] border border-solen-stone/30 bg-solen-white p-6">
          <h2 className="mb-4 font-editorial text-xl text-solen-black">Profile</h2>
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="space-y-1">
              <label htmlFor="email-ro" className="font-ui text-xs text-solen-grey">Email</label>
              <input
                id="email-ro"
                type="email"
                value={user.email ?? ''}
                readOnly
                className="w-full rounded border border-solen-stone/30 bg-solen-off-white px-3 py-2 font-ui text-sm text-solen-grey"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="full-name" className="font-ui text-xs text-solen-grey">Full Name</label>
              <input
                id="full-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded border border-solen-stone/40 bg-transparent px-3 py-2 font-ui text-sm text-solen-black focus:outline-none focus:ring-2 focus:ring-solen-black"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="phone" className="font-ui text-xs text-solen-grey">Phone</label>
              <input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded border border-solen-stone/40 bg-transparent px-3 py-2 font-ui text-sm text-solen-black focus:outline-none focus:ring-2 focus:ring-solen-black"
                placeholder="+92 300 0000000"
              />
            </div>
            {saveMsg && (
              <p className="font-ui text-xs text-solen-grey">{saveMsg}</p>
            )}
            <Button type="submit" variant="primary" size="sm" disabled={saving}>
              {saving ? 'Saving…' : 'Save Changes'}
            </Button>
          </form>
        </section>

        {/* Addresses */}
        <section className="rounded-lg border border-solen-stone/30 bg-white p-6 shadow-sm">
          <h2 className="mb-4 font-editorial text-xl text-solen-black">Addresses</h2>
          {addresses.length === 0 ? (
            <p className="font-ui text-sm text-solen-grey">No saved addresses.</p>
          ) : (
            <ul className="space-y-3">
              {addresses.map((addr) => (
                <li key={addr.id} className="rounded border border-solen-stone/30 p-3">
                  {addr.is_default && (
                    <span className="mb-1 inline-block rounded bg-solen-black px-2 py-0.5 font-ui text-[10px] text-solen-off-white">
                      Default
                    </span>
                  )}
                  <p className="font-ui text-sm font-medium text-solen-black">{addr.full_name}</p>
                  <p className="font-ui text-xs text-solen-grey">
                    {addr.address_line1}
                    {addr.address_line2 ? `, ${addr.address_line2}` : ''},{' '}
                    {addr.city}
                    {addr.postal_code ? ` ${addr.postal_code}` : ''}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Order history */}
      <section className="mt-8 rounded-lg border border-solen-stone/30 bg-white p-6 shadow-sm">
        <h2 className="mb-4 font-editorial text-xl text-solen-black">Recent Orders</h2>
        {orders.length === 0 ? (
          <p className="font-ui text-sm text-solen-grey">No orders yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-solen-stone/30">
                  <th className="pb-2 text-left font-ui text-xs uppercase tracking-wider text-solen-grey">Order</th>
                  <th className="pb-2 text-left font-ui text-xs uppercase tracking-wider text-solen-grey">Date</th>
                  <th className="pb-2 text-right font-ui text-xs uppercase tracking-wider text-solen-grey">Total</th>
                  <th className="pb-2 text-left font-ui text-xs uppercase tracking-wider text-solen-grey">Status</th>
                  <th className="pb-2" />
                </tr>
              </thead>
              <tbody className="divide-y divide-solen-stone/20">
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td className="py-3 font-ui text-sm text-solen-black">#{order.order_number}</td>
                    <td className="py-3 font-ui text-sm text-solen-grey">
                      {new Date(order.created_at).toLocaleDateString('en-PK', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </td>
                    <td className="py-3 text-right font-ui text-sm text-solen-black tabular-nums">
                      PKR {order.total.toLocaleString()}
                    </td>
                    <td className="py-3">
                      <span
                        className={`inline-block rounded px-2 py-0.5 font-ui text-xs ${STATUS_COLOR[order.order_status] ?? 'bg-solen-stone/20 text-solen-grey'}`}
                      >
                        {STATUS_LABEL[order.order_status] ?? order.order_status}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <Link
                        href={`/orders/${order.id}`}
                        className="font-ui text-xs text-solen-grey underline underline-offset-4 hover:text-solen-black"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
