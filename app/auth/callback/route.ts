import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyClient = any

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/account'

  if (!code) {
    return NextResponse.redirect(new URL('/auth/login', request.url))
  }

  const supabase: AnyClient = await createClient()
  const { error } = await supabase.auth.exchangeCodeForSession(code)

  if (error) {
    return NextResponse.redirect(new URL('/auth/login?error=callback_failed', request.url))
  }

  // Merge guest cart if a session ID cookie is present
  const sessionId = request.cookies.get('solen_session_id')?.value
  if (sessionId) {
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (user) {
      const { data: guestItems } = await supabase
        .from('cart_items')
        .select('*')
        .eq('session_id', sessionId)

      if (guestItems && guestItems.length > 0) {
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
      }
    }
  }

  return NextResponse.redirect(new URL(next, request.url))
}
