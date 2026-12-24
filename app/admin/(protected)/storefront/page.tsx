'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Eye, Save, Send, ArrowUp, ArrowDown } from 'lucide-react'

interface SectionVisibility {
  id: string
  label: string
  visible: boolean
}

export default function StorefrontEditorPage() {
  const [hero, setHero] = useState({
    eyebrow: 'THRIFTKICKS Footwear',
    heading: 'Defined by Every Step.',
    description:
      'Restrained silhouettes, considered proportions, and quiet confidence for everyday movement.',
    primaryCtaLabel: 'Shop Footwear',
    primaryCtaHref: '/shop',
    secondaryCtaLabel: 'Collections',
    secondaryCtaHref: '/collections',
    imageUrl: '',
  })
  const [announcement, setAnnouncement] = useState({
    enabled: false,
    text: 'Complimentary shipping on orders over PKR 15,000',
    link: '/shop',
  })
  const [sections, setSections] = useState<SectionVisibility[]>([
    { id: 'showcase', label: 'Diagonal Shoe Showcase', visible: true },
    { id: 'featured_collections', label: 'Featured Collections', visible: true },
    { id: 'featured_products', label: 'Featured Products', visible: true },
    { id: 'brand_story', label: 'Brand Story', visible: true },
    { id: 'newsletter', label: 'Newsletter', visible: true },
  ])
  const [footer, setFooter] = useState({
    tagline:
      'Curated sneakers and contemporary streetwear footwear, engineered for everyday movement.',
    copyright: '© 2026 THRIFTKICKS. All rights reserved.',
  })

  const [previewOpen, setPreviewOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [statusMsg, setStatusMsg] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/admin/storefront')
      .then((r) => r.json())
      .then((json) => {
        for (const row of json.sections ?? []) {
          const val = row.draft_data ?? row.data
          if (!val) continue
          if (row.key === 'hero') setHero((prev) => ({ ...prev, ...val }))
          if (row.key === 'announcement_bar') setAnnouncement((prev) => ({ ...prev, ...val }))
          if (row.key === 'homepage_sections' && Array.isArray(val.sections)) {
            setSections(val.sections)
          }
          if (row.key === 'footer') setFooter((prev) => ({ ...prev, ...val }))
        }
      })
      .catch(() => {})
  }, [])

  function moveSection(index: number, dir: -1 | 1) {
    const target = index + dir
    if (target < 0 || target >= sections.length) return
    const copy = [...sections]
    const [item] = copy.splice(index, 1)
    copy.splice(target, 0, item)
    setSections(copy)
  }

  async function saveAll(publish: boolean) {
    setSaving(true)
    setStatusMsg(null)
    try {
      const payloads = [
        { key: 'hero', data: hero, publish },
        { key: 'announcement_bar', data: announcement, publish },
        { key: 'homepage_sections', data: { sections }, publish },
        { key: 'footer', data: footer, publish },
      ]
      for (const p of payloads) {
        const res = await fetch('/api/admin/storefront', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(p),
        })
        if (!res.ok) {
          const err = await res.json()
          throw new Error(err.error || 'Failed to save')
        }
      }
      setStatusMsg(
        publish
          ? 'Storefront changes published to the live website.'
          : 'Draft saved.'
      )
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl font-light text-solen-black">
            Storefront Editor
          </h1>
          <p className="mt-1 font-ui text-sm text-solen-grey">
            Control homepage hero, announcement bar, section order, and footer without code deploys.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setPreviewOpen((p) => !p)}
          >
            <Eye size={14} />
            {previewOpen ? 'Hide Preview' : 'Live Preview'}
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={saving}
            onClick={() => saveAll(false)}
          >
            <Save size={14} />
            Save Draft
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            disabled={saving}
            onClick={() => saveAll(true)}
          >
            <Send size={14} />
            {saving ? 'Publishing…' : 'Publish Live'}
          </Button>
        </div>
      </div>

      {statusMsg && (
        <div className="rounded border border-solen-stone/40 bg-solen-white px-4 py-3 font-ui text-sm">
          {statusMsg}
        </div>
      )}

      {previewOpen && (
        <div className="rounded-[2px] border border-solen-black bg-solen-off-white overflow-hidden">
          {announcement.enabled && (
            <div className="bg-solen-black py-2 px-4 text-center font-ui text-[11px] uppercase tracking-[0.18em] text-solen-off-white">
              {announcement.text}
            </div>
          )}
          <div className="p-8 space-y-3">
            <span className="font-ui text-[10px] uppercase tracking-[0.22em] text-solen-grey">
              {hero.eyebrow}
            </span>
            <h2 className="font-editorial text-4xl font-light text-solen-black">{hero.heading}</h2>
            <p className="max-w-md font-ui text-sm text-solen-charcoal">{hero.description}</p>
            <div className="flex gap-3 pt-2">
              <span className="rounded-[2px] bg-solen-black px-5 py-2 font-ui text-xs uppercase tracking-wider text-white">
                {hero.primaryCtaLabel}
              </span>
              <span className="rounded-[2px] border border-solen-black px-5 py-2 font-ui text-xs uppercase tracking-wider text-solen-black">
                {hero.secondaryCtaLabel}
              </span>
            </div>
          </div>
          <div className="bg-solen-black px-8 py-4 font-ui text-xs text-solen-off-white/70 flex justify-between">
            <span>{footer.tagline}</span>
            <span>{footer.copyright}</span>
          </div>
        </div>
      )}

      {/* Announcement Bar */}
      <section className="rounded-[2px] border border-solen-stone/30 bg-solen-white p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-editorial text-xl text-solen-black">Announcement Bar</h2>
          <label className="flex items-center gap-2 font-ui text-sm">
            <input
              type="checkbox"
              checked={announcement.enabled}
              onChange={(e) => setAnnouncement({ ...announcement, enabled: e.target.checked })}
              className="h-4 w-4 accent-solen-black"
            />
            Visible
          </label>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <input
            value={announcement.text}
            onChange={(e) => setAnnouncement({ ...announcement, text: e.target.value })}
            placeholder="Announcement message"
            className="rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm"
          />
          <input
            value={announcement.link}
            onChange={(e) => setAnnouncement({ ...announcement, link: e.target.value })}
            placeholder="Target link (e.g. /shop)"
            className="rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm"
          />
        </div>
      </section>

      {/* Hero Section */}
      <section className="rounded-[2px] border border-solen-stone/30 bg-solen-white p-6 space-y-4">
        <h2 className="font-editorial text-xl text-solen-black">Hero Content</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block font-ui text-xs uppercase tracking-wider text-solen-grey mb-1">
              Eyebrow
            </label>
            <input
              value={hero.eyebrow}
              onChange={(e) => setHero({ ...hero, eyebrow: e.target.value })}
              className="w-full rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm"
            />
          </div>
          <div>
            <label className="block font-ui text-xs uppercase tracking-wider text-solen-grey mb-1">
              Hero Heading
            </label>
            <input
              value={hero.heading}
              onChange={(e) => setHero({ ...hero, heading: e.target.value })}
              className="w-full rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block font-ui text-xs uppercase tracking-wider text-solen-grey mb-1">
            Hero Description
          </label>
          <textarea
            rows={2}
            value={hero.description}
            onChange={(e) => setHero({ ...hero, description: e.target.value })}
            className="w-full rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm"
          />
        </div>
      </section>

      {/* Section Order & Visibility */}
      <section className="rounded-[2px] border border-solen-stone/30 bg-solen-white p-6 space-y-3">
        <h2 className="font-editorial text-xl text-solen-black">Homepage Sections & Ordering</h2>
        <div className="divide-y divide-solen-stone/15">
          {sections.map((sec, idx) => (
            <div key={sec.id} className="flex items-center justify-between py-2.5">
              <label className="flex items-center gap-3 font-ui text-sm">
                <input
                  type="checkbox"
                  checked={sec.visible}
                  onChange={(e) =>
                    setSections((prev) =>
                      prev.map((s) => (s.id === sec.id ? { ...s, visible: e.target.checked } : s))
                    )
                  }
                  className="h-4 w-4 accent-solen-black"
                />
                {sec.label}
              </label>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => moveSection(idx, -1)}
                  disabled={idx === 0}
                  className="p-1 text-solen-charcoal hover:text-solen-black disabled:opacity-30"
                >
                  <ArrowUp size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => moveSection(idx, 1)}
                  disabled={idx === sections.length - 1}
                  className="p-1 text-solen-charcoal hover:text-solen-black disabled:opacity-30"
                >
                  <ArrowDown size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer Content */}
      <section className="rounded-[2px] border border-solen-stone/30 bg-solen-white p-6 space-y-4">
        <h2 className="font-editorial text-xl text-solen-black">Footer</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block font-ui text-xs uppercase tracking-wider text-solen-grey mb-1">
              Brand Tagline
            </label>
            <input
              value={footer.tagline}
              onChange={(e) => setFooter({ ...footer, tagline: e.target.value })}
              className="w-full rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm"
            />
          </div>
          <div>
            <label className="block font-ui text-xs uppercase tracking-wider text-solen-grey mb-1">
              Copyright Line
            </label>
            <input
              value={footer.copyright}
              onChange={(e) => setFooter({ ...footer, copyright: e.target.value })}
              className="w-full rounded-[2px] border border-solen-stone/50 px-3 py-2 font-ui text-sm"
            />
          </div>
        </div>
      </section>
    </div>
  )
}
