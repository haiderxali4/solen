export interface ShowcaseShoeSize {
  label: string
  inStock: boolean
}

export interface ShowcaseShoe {
  id: string
  slug: string
  name: string
  collection: string
  price: string
  numericPrice: number
  description: string
  image: string
  alt: string
  sizes: ShowcaseShoeSize[]
}

export const SHOWCASE_SHOES: ShowcaseShoe[] = [
  {
    id: 'obsidian-chelsea',
    slug: 'obsidian-chelsea-boot',
    name: 'Obsidian Chelsea Boot',
    collection: 'Artisan Series',
    price: 'PKR 34,500',
    numericPrice: 34500,
    description:
      'Full-grain black calfskin upper with hand-lasted elastic gussets and a stacked leather Goodyear-welted heel.',
    image: '/images/shoes/obsidian-chelsea-boot.png',
    alt: 'Obsidian Chelsea Boot in black full-grain leather',
    sizes: [
      { label: 'UK 7', inStock: true },
      { label: 'UK 8', inStock: true },
      { label: 'UK 9', inStock: true },
      { label: 'UK 10', inStock: true },
      { label: 'UK 11', inStock: false },
    ],
  },
  {
    id: 'alabaster-court',
    slug: 'alabaster-court-low',
    name: 'Alabaster Court Low',
    collection: 'Urban Essentials',
    price: 'PKR 24,000',
    numericPrice: 24000,
    description:
      'Minimalist low-top silhouette in supple white calfskin with tonal stitched paneling and a clean rubber cupsole.',
    image: '/images/shoes/alabaster-court-low.png',
    alt: 'Alabaster Court Low minimalist white sneaker',
    sizes: [
      { label: 'UK 6', inStock: true },
      { label: 'UK 7', inStock: true },
      { label: 'UK 8', inStock: true },
      { label: 'UK 9', inStock: false },
      { label: 'UK 10', inStock: true },
    ],
  },
  {
    id: 'cognac-field',
    slug: 'cognac-field-boot',
    name: 'Cognac Field Boot',
    collection: 'Heritage Archive',
    price: 'PKR 36,000',
    numericPrice: 36000,
    description:
      'Burnished cognac leather lace-up boot featuring brass speed hooks, cap-toe stitching, and a commando lug sole.',
    image: '/images/shoes/cognac-field-boot.png',
    alt: 'Cognac Field Boot in burnished brown leather',
    sizes: [
      { label: 'UK 7', inStock: true },
      { label: 'UK 8', inStock: true },
      { label: 'UK 9', inStock: true },
      { label: 'UK 10', inStock: true },
      { label: 'UK 11', inStock: true },
    ],
  },
  {
    id: 'slate-stride',
    slug: 'slate-stride-runner',
    name: 'Slate Stride Runner',
    collection: 'Kinetic Studio',
    price: 'PKR 26,500',
    numericPrice: 26500,
    description:
      'Technical runner pairing breathable cool-grey mesh and brushed suede overlays atop a sculpted EVA midsole.',
    image: '/images/shoes/slate-stride-runner.png',
    alt: 'Slate Stride Runner in cool grey technical mesh and suede',
    sizes: [
      { label: 'UK 7', inStock: false },
      { label: 'UK 8', inStock: true },
      { label: 'UK 9', inStock: true },
      { label: 'UK 10', inStock: true },
      { label: 'UK 11', inStock: true },
    ],
  },
  {
    id: 'noir-atelier-high',
    slug: 'noir-atelier-high',
    name: 'Noir Atelier High',
    collection: 'Urban Essentials',
    price: 'PKR 28,900',
    numericPrice: 28900,
    description:
      'Architectural high-top in matte black leather contrasted with a vulcanized cream rubber sole and toe cap.',
    image: '/images/shoes/noir-atelier-high.png',
    alt: 'Noir Atelier High black high-top sneaker with cream sole',
    sizes: [
      { label: 'UK 6', inStock: true },
      { label: 'UK 7', inStock: true },
      { label: 'UK 8', inStock: true },
      { label: 'UK 9', inStock: true },
      { label: 'UK 10', inStock: false },
    ],
  },
  {
    id: 'ecru-studio',
    slug: 'ecru-studio-trainer',
    name: 'Ecru Studio Trainer',
    collection: 'Permanent Line',
    price: 'PKR 25,500',
    numericPrice: 25500,
    description:
      'Everyday trainer crafted in cream and warm stone suede with tonal flat laces and a natural gum outsole.',
    image: '/images/shoes/ecru-studio-trainer.png',
    alt: 'Ecru Studio Trainer in cream and warm stone suede',
    sizes: [
      { label: 'UK 7', inStock: true },
      { label: 'UK 8', inStock: false },
      { label: 'UK 9', inStock: true },
      { label: 'UK 10', inStock: true },
      { label: 'UK 11', inStock: true },
    ],
  },
  {
    id: 'espresso-monk',
    slug: 'espresso-monk-loafer',
    name: 'Espresso Monk Loafer',
    collection: 'Atelier Dress',
    price: 'PKR 31,000',
    numericPrice: 31000,
    description:
      'Dark espresso museum-calf leather single monk-strap shoe finished with a brushed metallic buckle and leather sole.',
    image: '/images/shoes/espresso-monk-loafer.png',
    alt: 'Espresso Monk Loafer in dark brown leather with brushed buckle',
    sizes: [
      { label: 'UK 7', inStock: true },
      { label: 'UK 8', inStock: true },
      { label: 'UK 9', inStock: true },
      { label: 'UK 10', inStock: true },
      { label: 'UK 11', inStock: true },
    ],
  },
]

import type { Product, ProductVariant } from '@/types'
import type { Database } from '@/types/database'

type ProductImage = Database['public']['Tables']['product_images']['Row']

export interface FallbackCatalogEntry {
  product: Product
  images: ProductImage[]
  variants: ProductVariant[]
  collectionName: string
}

export function getFallbackCatalog(): FallbackCatalogEntry[] {
  return SHOWCASE_SHOES.map((shoe, idx) => {
    const inStockCount = shoe.sizes.filter((s) => s.inStock).length * 4
    const product: Product = {
      id: shoe.id,
      name: shoe.name,
      slug: shoe.slug,
      description: shoe.description,
      short_description: shoe.description,
      price: shoe.numericPrice,
      compare_at_price: null,
      cost_price: null,
      sku: shoe.id.toUpperCase(),
      category_id: null,
      is_active: true,
      is_featured: idx < 4,
      stock_quantity: inStockCount,
      weight_grams: 850,
      material: 'Full-grain leather & natural rubber',
      care_instructions: 'Wipe with a soft damp cloth and condition leather periodically.',
      created_at: '2026-01-01T00:00:00Z',
      updated_at: '2026-01-01T00:00:00Z',
    }
    const images: ProductImage[] = [
      {
        id: `${shoe.id}-img-1`,
        product_id: shoe.id,
        url: shoe.image,
        alt_text: shoe.alt,
        sort_order: 0,
        is_primary: true,
      },
    ]
    const variants: ProductVariant[] = shoe.sizes.map((s) => ({
      id: `${shoe.id}-${s.label.replace(/\s+/g, '').toLowerCase()}`,
      product_id: shoe.id,
      size: s.label,
      color: null,
      sku: `${shoe.id.toUpperCase()}-${s.label.replace(/\s+/g, '')}`,
      price_override: null,
      stock_quantity: s.inStock ? 4 : 0,
      is_active: true,
    }))
    return { product, images, variants, collectionName: shoe.collection }
  })
}

export function getFallbackProductBySlug(slug: string): FallbackCatalogEntry | null {
  return getFallbackCatalog().find((entry) => entry.product.slug === slug) ?? null
}
