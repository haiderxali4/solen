'use client'

import { useEffect, useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ShieldCheck, UserPlus, Trash2 } from 'lucide-react'

interface StaffRow {
  id: string
  email: string
  full_name: string | null
  role: 'SUPER_ADMIN' | 'ADMIN' | 'INVENTORY_MANAGER' | 'ORDER_MANAGER' | 'CONTENT_MANAGER'
  is_active: boolean
  is_suspended: boolean
  created_at: string
}

export default function StaffManagementPage() {
  const [staff, setStaff] = useState<StaffRow[]>([])
  const [loading, setLoading] = useState(true)
  const [email, setEmail] = useState('')
  const [fullName, setFullName] = useState('')
  const [role, setRole] = useState<StaffRow['role']>('ADMIN')
  const [error, setError] = useState<string | null>(null)
  const [msg, setMsg] = useState<string | null>(null)

  const loadStaff = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/staff')
      const json = await res.json()
      if (res.ok) setStaff(json.staff ?? [])
      else setError(json.error || 'Failed to load staff')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadStaff()
  }, [loadStaff])

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setMsg(null)
    const res = await fetch('/api/admin/staff', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, full_name: fullName || undefined, role }),
    })
    const json = await res.json()
    if (!res.ok) {
      setError(json.error || 'Failed to invite administrator')
      return
    }
    setEmail('')
    setFullName('')
    setMsg(`Assigned ${role} access to ${json.staff.email}.`)
    loadStaff()
  }

  async function handleRoleChange(id: string, newRole: StaffRow['role']) {
    setError(null)
    const res = await fetch(`/api/admin/staff/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: newRole }),
    })
    const json = await res.json()
    if (!res.ok) {
      setError(json.error || 'Failed to update role')
      return
    }
    loadStaff()
  }

  async function toggleSuspend(s: StaffRow) {
    setError(null)
    const res = await fetch(`/api/admin/staff/${s.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_suspended: !s.is_suspended }),
    })
    const json = await res.json()
    if (!res.ok) {
      setError(json.error || 'Action not permitted')
      return
    }
    loadStaff()
  }

  async function handleRemove(s: StaffRow) {
    if (!window.confirm(`Revoke admin access for ${s.email}?`)) return
    setError(null)
    const res = await fetch(`/api/admin/staff/${s.id}`, { method: 'DELETE' })
    const json = await res.json()
    if (!res.ok) {
      setError(json.error || 'Cannot remove administrator')
      return
    }
    loadStaff()
  }

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="font-editorial text-3xl font-light text-solen-black">
          Administrators & Permissions
        </h1>
        <p className="mt-1 font-ui text-sm text-solen-grey">
          Manage staff roles and access. <code className="font-mono">adil@gmail.com</code> is
          permanently protected as Super Admin.
        </p>
      </div>

      {error && (
        <div className="rounded border border-red-300 bg-red-50 px-4 py-3 font-ui text-sm text-red-800">
          {error}
        </div>
      )}
      {msg && (
        <div className="rounded border border-emerald-300 bg-emerald-50 px-4 py-3 font-ui text-sm text-emerald-800">
          {msg}
        </div>
      )}

      <form
        onSubmit={handleInvite}
        className="rounded-[2px] border border-solen-stone/30 bg-solen-white p-6 space-y-4"
      >
        <h2 className="font-editorial text-xl text-solen-black">Invite / Assign Administrator</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="staff@thriftkicks.com"
            className="rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm"
          />
          <input
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Full Name"
            className="rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm"
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as StaffRow['role'])}
            className="rounded-[2px] border border-solen-stone/50 bg-white px-3 py-2 font-ui text-sm"
          >
            <option value="ADMIN">ADMIN</option>
            <option value="INVENTORY_MANAGER">INVENTORY_MANAGER</option>
            <option value="ORDER_MANAGER">ORDER_MANAGER</option>
            <option value="CONTENT_MANAGER">CONTENT_MANAGER</option>
            <option value="SUPER_ADMIN">SUPER_ADMIN</option>
          </select>
          <Button type="submit" variant="primary" size="md">
            <UserPlus size={15} />
            Grant Access
          </Button>
        </div>
      </form>

      <div className="overflow-x-auto rounded-[2px] border border-solen-stone/30 bg-solen-white">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-solen-stone/30 font-ui text-[11px] uppercase tracking-wider text-solen-grey">
              <th className="p-4">Administrator</th>
              <th className="p-4">Role</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-solen-stone/15 font-ui text-sm">
            {loading ? (
              <tr>
                <td colSpan={4} className="p-8 text-center text-solen-grey">
                  Loading administrators…
                </td>
              </tr>
            ) : staff.length === 0 ? (
              <tr>
                <td colSpan={4} className="p-8 text-center text-solen-grey">
                  No staff records found.
                </td>
              </tr>
            ) : (
              staff.map((s) => {
                const isProtected = s.email.toLowerCase() === 'adil@gmail.com'
                return (
                  <tr key={s.id}>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <ShieldCheck size={16} className="text-solen-black shrink-0" />
                        <div>
                          <p className="font-medium text-solen-black">{s.full_name || s.email}</p>
                          <p className="text-xs text-solen-grey">{s.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <select
                        disabled={isProtected}
                        value={s.role}
                        onChange={(e) =>
                          handleRoleChange(s.id, e.target.value as StaffRow['role'])
                        }
                        className="rounded border border-solen-stone/50 bg-white px-2.5 py-1 text-xs disabled:opacity-60"
                      >
                        <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                        <option value="ADMIN">ADMIN</option>
                        <option value="INVENTORY_MANAGER">INVENTORY_MANAGER</option>
                        <option value="ORDER_MANAGER">ORDER_MANAGER</option>
                        <option value="CONTENT_MANAGER">CONTENT_MANAGER</option>
                      </select>
                    </td>
                    <td className="p-4">
                      <Badge variant={s.is_suspended ? 'destructive' : 'success'}>
                        {s.is_suspended ? 'Suspended' : 'Active'}
                      </Badge>
                    </td>
                    <td className="p-4 text-right">
                      {isProtected ? (
                        <span className="font-ui text-xs text-solen-grey">Protected Super Admin</span>
                      ) : (
                        <div className="flex justify-end gap-2">
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => toggleSuspend(s)}
                          >
                            {s.is_suspended ? 'Reactivate' : 'Suspend'}
                          </Button>
                          <button
                            type="button"
                            onClick={() => handleRemove(s)}
                            className="p-1.5 text-red-600 hover:text-red-800"
                            title="Revoke access"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      )}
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
