'use server'

import { revalidatePath } from 'next/cache'
import { getAdminClient } from '@/lib/supabase/admin'

export async function updateOrderStatusAction(
  orderId: string,
  status: string,
  notes?: string
) {
  try {
    const adminClient = getAdminClient()

    const { data: order, error } = await adminClient
      .from('orders')
      // @ts-ignore
      .update({
        order_status: status,
        notes: notes || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', orderId)
      .select()
      .single()

    if (error) throw error

    // TODO: Send status email via email service
    // import { emailService } from '@/lib/email'
    // await emailService.sendOrderStatusEmail(order.email, status, order.order_number)

    revalidatePath('/admin/orders')

    return { success: true, data: order }
  } catch (error) {
    console.error('Update order status error:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to update order status',
    }
  }
}
