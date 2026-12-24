import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin, logAdminActivity } from '@/lib/auth/admin'
import { getAdminClient } from '@/lib/supabase/admin'
import { z } from 'zod'

const adjustSchema = z.object({
  product_id: z.string().uuid(),
  variant_id: z.string().uuid().nullable().optional(),
  mode: z.enum(['increase', 'decrease', 'set']),
  quantity: z.number().int().min(0),
  reason: z.string().min(1).max(200),
})

export async function GET() {
  const auth = await requireAdmin('products:read')
  if (!auth.ok) return auth.response

  try {
    const adminClient = getAdminClient()
    const [productsRes, movementsRes] = await Promise.all([
      adminClient
        .from('products')
        .select('id, name, sku, price, cost_price, stock_quantity, status, variants:product_variants(id, size, color, sku, stock_quantity, is_active)')
        .order('name', { ascending: true }),
      adminClient
        .from('inventory_movements')
        .select('*, product:products(name)')
        .order('created_at', { ascending: false })
        .limit(50),
    ])

    if (productsRes.error) throw productsRes.error

    const products = productsRes.data ?? []
    let totalUnits = 0
    let outOfStockSizes = 0
    let lowStockSizes = 0
    let inventoryValue = 0

    for (const p of products) {
      const variants = (p.variants ?? []).filter((v: { is_active: boolean }) => v.is_active)
      if (variants.length > 0) {
        for (const v of variants) {
          totalUnits += v.stock_quantity
          inventoryValue += v.stock_quantity * Number(p.cost_price ?? p.price ?? 0)
          if (v.stock_quantity === 0) outOfStockSizes++
          else if (v.stock_quantity <= 3) lowStockSizes++
        }
      } else {
        totalUnits += p.stock_quantity
        inventoryValue += p.stock_quantity * Number(p.cost_price ?? p.price ?? 0)
      }
    }

    return NextResponse.json({
      summary: {
        totalProducts: products.length,
        totalUnits,
        outOfStockSizes,
        lowStockSizes,
        inventoryValue,
      },
      products,
      movements: movementsRes.data ?? [],
    })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load inventory' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin('inventory:write')
  if (!auth.ok) return auth.response

  try {
    const body = await request.json()
    const data = adjustSchema.parse(body)
    const adminClient = getAdminClient()

    let prevQty = 0
    let newQty = 0
    let sizeLabel: string | null = null

    if (data.variant_id) {
      const { data: variant, error: vErr } = await adminClient
        .from('product_variants')
        .select('*')
        .eq('id', data.variant_id)
        .eq('product_id', data.product_id)
        .single()
      if (vErr || !variant) {
        return NextResponse.json({ error: 'Variant not found' }, { status: 404 })
      }
      prevQty = variant.stock_quantity
      sizeLabel = variant.size
      newQty =
        data.mode === 'increase'
          ? prevQty + data.quantity
          : data.mode === 'decrease'
            ? Math.max(0, prevQty - data.quantity)
            : data.quantity

      const { error: updErr } = await adminClient
        .from('product_variants')
        .update({ stock_quantity: newQty })
        .eq('id', variant.id)
      if (updErr) throw updErr

      // Recompute parent product stock_quantity
      const { data: allVars } = await adminClient
        .from('product_variants')
        .select('stock_quantity, is_active')
        .eq('product_id', data.product_id)
      const total = (allVars ?? [])
        .filter((v: { is_active: boolean }) => v.is_active)
        .reduce((s: number, v: { stock_quantity: number }) => s + v.stock_quantity, 0)

      await adminClient
        .from('products')
        .update({ stock_quantity: total, updated_at: new Date().toISOString() })
        .eq('id', data.product_id)
    } else {
      const { data: prod, error: pErr } = await adminClient
        .from('products')
        .select('stock_quantity')
        .eq('id', data.product_id)
        .single()
      if (pErr || !prod) {
        return NextResponse.json({ error: 'Product not found' }, { status: 404 })
      }
      prevQty = prod.stock_quantity
      newQty =
        data.mode === 'increase'
          ? prevQty + data.quantity
          : data.mode === 'decrease'
            ? Math.max(0, prevQty - data.quantity)
            : data.quantity

      await adminClient
        .from('products')
        .update({ stock_quantity: newQty, updated_at: new Date().toISOString() })
        .eq('id', data.product_id)
    }

    await adminClient.from('inventory_movements').insert({
      product_id: data.product_id,
      variant_id: data.variant_id ?? null,
      size: sizeLabel,
      previous_quantity: prevQty,
      new_quantity: newQty,
      delta: newQty - prevQty,
      reason: data.reason,
      actor_id: auth.session.userId,
    })

    await logAdminActivity({
      session: auth.session,
      action: 'adjust_inventory',
      resourceType: data.variant_id ? 'product_variant' : 'product',
      resourceId: data.variant_id || data.product_id,
      previousValue: { stock_quantity: prevQty, size: sizeLabel },
      newValue: { stock_quantity: newQty, size: sizeLabel, reason: data.reason },
    })

    return NextResponse.json({ success: true, previous_quantity: prevQty, new_quantity: newQty })
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues[0]?.message || 'Invalid adjustment' }, { status: 400 })
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to adjust inventory' },
      { status: 500 }
    )
  }
}
