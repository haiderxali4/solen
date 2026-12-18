'use server'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyClient = any

import { createClient } from '@/lib/supabase/server'

export async function addToCartAction(
  productId: string,
  variantId: string | null,
  quantity: number
) {
  const supabase: AnyClient = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  const { data, error } = await supabase
    .from('cart_items')
    .upsert(
      { user_id: user.id, product_id: productId, variant_id: variantId, quantity },
      { onConflict: 'user_id,product_id,variant_id' }
    )
    .select()
    .single()

  if (error) return { error: error.message as string }
  return { item: data }
}

export async function removeFromCartAction(cartItemId: string) {
  const supabase: AnyClient = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { error: 'Not authenticated' }

  const { error } = await supabase
    .from('cart_items')
    .delete()
    .eq('id', cartItemId)
    .eq('user_id', user.id)

  if (error) return { error: error.message as string }
  return { success: true }
}

export async function mergeCartAction(sessionId: string) {
  if (!sessionId) return { error: 'No session ID provided' }

  const supabase: AnyClient = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { error: 'Not authenticated' }

  const { data: guestItems, error: fetchError } = await supabase
    .from('cart_items')
    .select('*')
    .eq('session_id', sessionId)

  if (fetchError) return { error: fetchError.message as string }
  if (!guestItems || guestItems.length === 0) return { merged: 0 }

  for (const item of guestItems) {
    await supabase
      .from('cart_items')
      .upsert(
        {
          user_id: user.id,
          product_id: item.product_id,
          variant_id: item.variant_id,
          quantity: item.quantity,
        },
        { onConflict: 'user_id,product_id,variant_id' }
      )
  }

  await supabase.from('cart_items').delete().eq('session_id', sessionId)

  return { merged: guestItems.length as number }
}
