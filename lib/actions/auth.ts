'use server'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyClient = any

import { createClient } from '@/lib/supabase/server'

export async function updateProfileAction(formData: {
  full_name?: string
  phone?: string
  avatar_url?: string
}) {
  const supabase: AnyClient = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { error: 'Not authenticated' }

  const { error } = await supabase
    .from('profiles')
    .update({
      full_name: formData.full_name,
      phone: formData.phone,
      avatar_url: formData.avatar_url,
      updated_at: new Date().toISOString(),
    })
    .eq('id', user.id)

  if (error) return { error: error.message as string }
  return { success: true }
}

export async function addAddressAction(formData: {
  label?: string
  full_name: string
  phone?: string
  address_line1: string
  address_line2?: string
  city: string
  state?: string
  postal_code?: string
  country?: string
  is_default?: boolean
}) {
  const supabase: AnyClient = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { error: 'Not authenticated' }

  if (formData.is_default) {
    await supabase
      .from('addresses')
      .update({ is_default: false })
      .eq('user_id', user.id)
  }

  const { data, error } = await supabase
    .from('addresses')
    .insert({
      user_id: user.id,
      label: formData.label ?? 'Home',
      full_name: formData.full_name,
      phone: formData.phone ?? null,
      address_line1: formData.address_line1,
      address_line2: formData.address_line2 ?? null,
      city: formData.city,
      state: formData.state ?? null,
      postal_code: formData.postal_code ?? null,
      country: formData.country ?? 'PK',
      is_default: formData.is_default ?? false,
    })
    .select()
    .single()

  if (error) return { error: error.message as string }
  return { address: data }
}

export async function deleteAddressAction(addressId: string) {
  const supabase: AnyClient = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { error: 'Not authenticated' }

  const { error } = await supabase
    .from('addresses')
    .delete()
    .eq('id', addressId)
    .eq('user_id', user.id)

  if (error) return { error: error.message as string }
  return { success: true }
}

export async function setDefaultAddressAction(addressId: string) {
  const supabase: AnyClient = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { error: 'Not authenticated' }

  await supabase
    .from('addresses')
    .update({ is_default: false })
    .eq('user_id', user.id)

  const { error } = await supabase
    .from('addresses')
    .update({ is_default: true })
    .eq('id', addressId)
    .eq('user_id', user.id)

  if (error) return { error: error.message as string }
  return { success: true }
}
