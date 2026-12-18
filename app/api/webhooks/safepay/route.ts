import { NextRequest, NextResponse } from 'next/server';
import { Webhook } from 'standardwebhooks';
import { createClient } from '@/lib/supabase/server';
import { emailService } from '@/lib/email';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyClient = any;

export async function POST(request: NextRequest) {
  try {
    const webhookSecret = process.env.SAFEPAY_WEBHOOK_SECRET;

    if (!webhookSecret) {
      console.error('[Safepay Webhook] SAFEPAY_WEBHOOK_SECRET not configured');
      return NextResponse.json(
        { error: 'Webhook not configured' },
        { status: 500 },
      );
    }

    // Get headers for signature verification
    const svixId = request.headers.get('webhook-id');
    const svixTimestamp = request.headers.get('webhook-timestamp');
    const svixSignature = request.headers.get('webhook-signature');

    if (!svixId || !svixTimestamp || !svixSignature) {
      console.error('[Safepay Webhook] Missing signature headers');
      return NextResponse.json(
        { error: 'Missing signature headers' },
        { status: 400 },
      );
    }

    // Get the raw body
    const payload = await request.text();

    // Verify webhook signature
    const wh = new Webhook(webhookSecret);

    let event;
    try {
      event = wh.verify(payload, {
        'webhook-id': svixId,
        'webhook-timestamp': svixTimestamp,
        'webhook-signature': svixSignature,
      });
    } catch (err) {
      console.error('[Safepay Webhook] Signature verification failed:', err);
      return NextResponse.json(
        { error: 'Invalid signature' },
        { status: 400 },
      );
    }

    // Parse the verified event
    const eventData = typeof event === 'string' ? JSON.parse(event) : event;

    console.log('[Safepay Webhook] Received event:', eventData.type);

    const supabase: AnyClient = await createClient();

    // Handle payment.success event
    if (eventData.type === 'payment.success') {
      const { order_id, transaction_id, amount } = eventData.data;

      // Find order by order_id or safepay_token
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .select('*, order_items(*)')
        .or(`id.eq.${order_id},order_number.eq.${order_id}`)
        .single();

      if (orderError || !order) {
        console.error('[Safepay Webhook] Order not found:', order_id);
        // Still return 200 to prevent retries
        return NextResponse.json({ received: true });
      }

      // Update order status
      const { error: updateError } = await supabase
        .from('orders')
        .update({
          status: 'confirmed',
          payment_status: 'paid',
          notes: `Payment completed via Safepay. Transaction ID: ${transaction_id}`,
        })
        .eq('id', order.id);

      if (updateError) {
        console.error('[Safepay Webhook] Failed to update order:', updateError);
      } else {
        console.log(
          `[Safepay Webhook] Order ${order.order_number} marked as paid`,
        );

        // Parse shipping address if it's a string
        const shippingAddress =
          typeof order.shipping_address === 'string'
            ? JSON.parse(order.shipping_address)
            : order.shipping_address;

        // Send order confirmation email
        await emailService.sendOrderConfirmation(
          order,
          shippingAddress.email || 'customer@example.com',
          shippingAddress.full_name || 'Customer',
        );
      }
    }

    // Handle payment.failed event
    if (eventData.type === 'payment.failed') {
      const { order_id, reason } = eventData.data;

      const { data: order } = await supabase
        .from('orders')
        .select('id, order_number')
        .or(`id.eq.${order_id},order_number.eq.${order_id}`)
        .single();

      if (order) {
        await supabase
          .from('orders')
          .update({
            status: 'cancelled',
            payment_status: 'failed',
            notes: `Payment failed: ${reason || 'Unknown reason'}`,
          })
          .eq('id', order.id);

        console.log(
          `[Safepay Webhook] Order ${order.order_number} marked as failed`,
        );
      }
    }

    // Always return 200 to acknowledge receipt
    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('[Safepay Webhook] Unexpected error:', error);
    // Still return 200 to prevent retries
    return NextResponse.json({ received: true });
  }
}
