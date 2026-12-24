'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'

const DEFAULT_SETTINGS: Record<string, string> = {
  store_name: 'THRIFTKICKS',
  store_description:
    'Curated sneakers and contemporary streetwear footwear, engineered for everyday movement.',
  contact_email: 'support@thriftkicks.com',
  contact_phone: '+92 300 0000000',
  currency: 'PKR',
  shipping_fee: '0',
  free_shipping_threshold: '15000',
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>(DEFAULT_SETTINGS)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/admin/settings')
      .then((r) => r.json())
      .then((json) => {
        if (json.settings) {
          setSettings((prev) => ({ ...prev, ...json.settings }))
        }
      })
      .finally(() => setLoading(false))
  }, [])

  function updateField(key: string, value: string) {
    setSettings((prev) => ({ ...prev, [key]: value }))
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setMessage(null)
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ settings }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Failed to save settings')
      setMessage('Store settings saved.')
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="p-8 font-ui text-sm text-solen-grey">Loading settings…</div>

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-3xl">
      <div>
        <h1 className="font-editorial text-3xl font-light text-solen-black">Store Settings</h1>
        <p className="mt-1 font-ui text-sm text-solen-grey">
          Essential store identity, contact details, currency, and shipping rules.
        </p>
      </div>

      {message && (
        <div className="rounded-[2px] border border-solen-stone/50 bg-solen-white px-4 py-3 font-ui text-sm">
          {message}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        <section className="rounded-[2px] border border-solen-stone/30 bg-solen-white p-6 space-y-4">
          <h2 className="font-editorial text-xl text-solen-black">Store Information</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block font-ui text-xs uppercase tracking-wider text-solen-grey mb-1">
                Store Name
              </label>
              <input
                value={settings.store_name}
                onChange={(e) => updateField('store_name', e.target.value)}
                className="w-full rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm"
              />
            </div>
            <div>
              <label className="block font-ui text-xs uppercase tracking-wider text-solen-grey mb-1">
                Currency
              </label>
              <input
                value={settings.currency}
                onChange={(e) => updateField('currency', e.target.value)}
                className="w-full rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm"
              />
            </div>
            <div>
              <label className="block font-ui text-xs uppercase tracking-wider text-solen-grey mb-1">
                Contact Email
              </label>
              <input
                type="email"
                value={settings.contact_email}
                onChange={(e) => updateField('contact_email', e.target.value)}
                className="w-full rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm"
              />
            </div>
            <div>
              <label className="block font-ui text-xs uppercase tracking-wider text-solen-grey mb-1">
                Contact Phone
              </label>
              <input
                value={settings.contact_phone}
                onChange={(e) => updateField('contact_phone', e.target.value)}
                className="w-full rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block font-ui text-xs uppercase tracking-wider text-solen-grey mb-1">
              Store Description
            </label>
            <textarea
              rows={2}
              value={settings.store_description}
              onChange={(e) => updateField('store_description', e.target.value)}
              className="w-full rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm"
            />
          </div>
        </section>

        <section className="rounded-[2px] border border-solen-stone/30 bg-solen-white p-6 space-y-4">
          <h2 className="font-editorial text-xl text-solen-black">Shipping Configuration</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block font-ui text-xs uppercase tracking-wider text-solen-grey mb-1">
                Standard Shipping Fee (PKR)
              </label>
              <input
                type="number"
                min={0}
                value={settings.shipping_fee}
                onChange={(e) => updateField('shipping_fee', e.target.value)}
                className="w-full rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm"
              />
            </div>
            <div>
              <label className="block font-ui text-xs uppercase tracking-wider text-solen-grey mb-1">
                Free Shipping Threshold (PKR)
              </label>
              <input
                type="number"
                min={0}
                value={settings.free_shipping_threshold}
                onChange={(e) => updateField('free_shipping_threshold', e.target.value)}
                className="w-full rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm"
              />
            </div>
          </div>
        </section>

        <Button type="submit" variant="primary" size="lg" disabled={saving}>
          {saving ? 'Saving…' : 'Save Settings'}
        </Button>
      </form>
    </div>
  )
}
