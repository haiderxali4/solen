'use server'

import { revalidatePath, revalidateTag } from 'next/cache'
import { getAdminClient } from '@/lib/supabase/admin'

type ProductInput = {
  name: string
  slug: string
  description?: string
  short_description?: string
  price: number
  compare_at_price?: number
  cost_price?: number
  sku?: string
  category_id?: string
  is_active: boolean
  is_featured: boolean
  stock_quantity: number
  weight_grams?: number
  material?: string
  care_instructions?: string
}

export async function createProductAction(data: ProductInput) {
  try {
    const adminClient = getAdminClient()

    // @ts-ignore - Supabase typing issue with admin client
    const { data: product, error } = await adminClient
      .from('products')
      .insert({
        name: data.name,
        slug: data.slug,
        description: data.description || null,
        short_description: data.short_description || null,
        price: data.price,
        compare_at_price: data.compare_at_price || null,
        cost_price: data.cost_price || null,
        sku: data.sku || null,
        category_id: data.category_id || null,
        is_active: data.is_active,
        is_featured: data.is_featured,
        stock_quantity: data.stock_quantity,
        weight_grams: data.weight_grams || null,
        material: data.material || null,
        care_instructions: data.care_instructions || null,
      } as any)
      .select()
      .single()

    if (error) throw error

    revalidatePath('/admin/products')

    return { success: true, data: product }
  } catch (error) {
    console.error('Create product error:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create product',
    }
  }
}

export async function updateProductAction(id: string, data: ProductInput) {
  try {
    const adminClient = getAdminClient()

    const { data: product, error } = await adminClient
      .from('products')
      // @ts-ignore
      .update({
        name: data.name,
        slug: data.slug,
        description: data.description || null,
        short_description: data.short_description || null,
        price: data.price,
        compare_at_price: data.compare_at_price || null,
        cost_price: data.cost_price || null,
        sku: data.sku || null,
        category_id: data.category_id || null,
        is_active: data.is_active,
        is_featured: data.is_featured,
        stock_quantity: data.stock_quantity,
        weight_grams: data.weight_grams || null,
        material: data.material || null,
        care_instructions: data.care_instructions || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error

    revalidatePath('/admin/products')

    return { success: true, data: product }
  } catch (error) {
    console.error('Update product error:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to update product',
    }
  }
}

export async function deleteProductAction(id: string) {
  try {
    const adminClient = getAdminClient()

    // Soft delete: set is_active to false
    const { error } = await adminClient
      .from('products')
      // @ts-ignore
      .update({ is_active: false, updated_at: new Date().toISOString() })
      .eq('id', id)

    if (error) throw error

    revalidatePath('/admin/products')

    return { success: true }
  } catch (error) {
    console.error('Delete product error:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to delete product',
    }
  }
}

export async function toggleProductStatusAction(id: string, isActive: boolean) {
  try {
    const adminClient = getAdminClient()

    const { error } = await adminClient
      .from('products')
      // @ts-ignore
      .update({ is_active: isActive, updated_at: new Date().toISOString() })
      .eq('id', id)

    if (error) throw error

    revalidatePath('/admin/products')

    return { success: true }
  } catch (error) {
    console.error('Toggle product status error:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to toggle product status',
    }
  }
}
