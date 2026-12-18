import type { MetadataRoute } from 'next'
import { createClient } from '@/lib/supabase/server'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, changeFrequency: 'daily', priority: 1.0 },
    { url: `${baseUrl}/shop`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/collections`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/about`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${baseUrl}/contact`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${baseUrl}/shipping`, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${baseUrl}/returns`, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${baseUrl}/privacy`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/terms`, changeFrequency: 'yearly', priority: 0.3 },
  ]

  try {
    const supabase = await createClient()
    const [productsRes, collectionsRes] = await Promise.all([
      supabase.from('products').select('slug, updated_at').eq('is_active', true),
      supabase.from('collections').select('slug, updated_at').eq('is_active', true),
    ])

    const productRoutes: MetadataRoute.Sitemap = (productsRes.data ?? []).map(
      (p: { slug: string; updated_at?: string }) => ({
        url: `${baseUrl}/product/${p.slug}`,
        lastModified: p.updated_at ? new Date(p.updated_at) : undefined,
        changeFrequency: 'weekly',
        priority: 0.8,
      })
    )

    const collectionRoutes: MetadataRoute.Sitemap = (collectionsRes.data ?? []).map(
      (c: { slug: string; updated_at?: string }) => ({
        url: `${baseUrl}/collections/${c.slug}`,
        lastModified: c.updated_at ? new Date(c.updated_at) : undefined,
        changeFrequency: 'weekly',
        priority: 0.7,
      })
    )

    return [...staticRoutes, ...collectionRoutes, ...productRoutes]
  } catch {
    return staticRoutes
  }
}
