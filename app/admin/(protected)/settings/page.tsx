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
  tax_rate: '0',
  announcement_message: 'Complimentary shipping on orders over PKR 15,000',
  instagram_url: '',
  tiktok_url: '',
  shipping_policy: '',
  return_policy: '',
  privacy_policy: '',
  terms_conditions: '',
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
    if (!window.confirm('Save store configuration changes?')) return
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
      setMessage('Store settings saved successfully.')
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="p-8 font-ui text-sm text-solen-grey">Loading settings…</div>

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-4xl">
      <div>
        <h1 className="font-editorial text-3xl font-light text-solen-black">Store Settings</h1>
        <p className="mt-1 font-ui text-sm text-solen-grey">
          Configure store details, shipping thresholds, tax rates, policies, and social links.
        </p>
      </div>

      {message && (
        <div className="rounded border border-solen-stone/50 bg-solen-white px-4 py-3 font-ui text-sm">
          {message}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        <section className="rounded-[2px] border border-solen-stone/30 bg-solen-white p-6 space-y-4">
          <h2 className="font-editorial text-xl text-solen-black">General Information</h2>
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
          <h2 className="font-editorial text-xl text-solen-black">Shipping, Tax & Announcements</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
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
            <div>
              <label className="block font-ui text-xs uppercase tracking-wider text-solen-grey mb-1">
                Tax Rate (%)
              </label>
              <input
                type="number"
                min={0}
                step="0.1"
                value={settings.tax_rate}
                onChange={(e) => updateField('tax_rate', e.target.value)}
                className="w-full rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block font-ui text-xs uppercase tracking-wider text-solen-grey mb-1">
              Announcement Message
            </label>
            <input
              value={settings.announcement_message}
              onChange={(e) => updateField('announcement_message', e.target.value)}
              className="w-full rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm"
            />
          </div>
        </section>

        <section className="rounded-[2px] border border-solen-stone/30 bg-solen-white p-6 space-y-4">
          <h2 className="font-editorial text-xl text-solen-black">Policies & Social</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input
              value={settings.instagram_url}
              onChange={(e) => updateField('instagram_url', e.target.value)}
              placeholder="Instagram URL"
              className="rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm"
            />
            <input
              value={settings.tiktok_url}
              onChange={(e) => updateField('tiktok_url', e.target.value)}
              placeholder="TikTok URL"
              className="rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm"
            />
          </div>
          <textarea
            rows={2}
            value={settings.shipping_policy}
            onChange={(e) => updateField('shipping_policy', e.target.value)}
            placeholder="Shipping policy content…"
            className="w-full rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm"
          />
          <textarea
            rows={2}
            value={settings.return_policy}
            onChange={(e) => updateField('return_policy', e.target.value)}
            placeholder="Return & exchange policy content…"
            className="w-full rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm"
          />
          <textarea
            rows={2}
            value={settings.privacy_policy}
            onChange={(e) => updateField('privacy_policy', e.target.value)}
            placeholder="Privacy policy content…"
            className="w-full rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm"
          />
          <textarea
            rows={2}
            value={settings.terms_conditions}
            onChange={(e) => updateField('terms_conditions', e.target.value)}
            placeholder="Terms and conditions…"
            className="w-full rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm"
          />
        </section>

        <Button type="submit" variant="primary" size="lg" disabled={saving}>
          {saving ? 'Saving…' : 'Save Store Settings'}
        </Button>
      </form>
    </div>
  )
}
