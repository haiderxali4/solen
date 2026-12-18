'use server'

import { createClient } from '@/lib/supabase/server'

export async function subscribeToNewsletter(
  email: string
): Promise<{ success: boolean; error?: string }> {
  if (!email || !email.includes('@')) {
    return { success: false, error: 'Please enter a valid email address.' }
  }

  try {
    const supabase = await createClient()
    // Cast to any to work around codegen type strictness for tables added post-generation.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any)
      .from('newsletter_subscribers')
      .upsert({ email: email.trim().toLowerCase() }, { onConflict: 'email' })

    if (error) {
      return { success: false, error: 'Could not subscribe. Please try again.' }
    }

    return { success: true }
  } catch {
    return { success: false, error: 'Could not subscribe. Please try again.' }
  }
}
