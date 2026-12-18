import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

type Params = Promise<{ id: string }>

export default async function OrderDetailPage({ params }: { params: Params }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: order, error } = await supabase
    .from('orders')
    .select(
      `
      *,
      items:order_items(*),
      profile:profiles(*)
    `
    )
    .eq('id', id)
    .single()

  if (error || !order) {
    notFound()
  }

  // Type assertion to work around Supabase typing issues
  const orderData = order as any
  const shippingAddress = orderData.shipping_address as any

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-3xl font-bold text-solen-black">
            Order {orderData.order_number}
          </h1>
          <p className="mt-1 font-ui text-sm text-solen-grey">
            Placed on {new Date(orderData.created_at).toLocaleDateString()}
          </p>
        </div>
        <Badge
          variant={
            orderData.order_status === 'delivered'
              ? 'success'
              : orderData.order_status === 'cancelled'
              ? 'destructive'
              : orderData.order_status === 'pending'
              ? 'warning'
              : 'default'
          }
        >
          {orderData.order_status}
        </Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Order Items */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-lg border border-solen-grey/20 bg-white p-6">
            <h2 className="mb-4 font-heading text-xl font-bold text-solen-black">
              Order Items
            </h2>
            <div className="space-y-4">
              {orderData.items?.map((item: any) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between border-b border-solen-grey/10 pb-4 last:border-0"
                >
                  <div>
                    <p className="font-ui text-sm font-medium text-solen-black">
                      {item.product_name}
                    </p>
                    {item.size && (
                      <p className="font-ui text-xs text-solen-grey">
                        {item.size}
                      </p>
                    )}
                    <p className="font-ui text-xs text-solen-grey">
                      Qty: {item.quantity}
                    </p>
                  </div>
                  <p className="font-ui text-sm font-medium text-solen-black">
                    PKR {item.subtotal.toLocaleString()}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 space-y-2 border-t border-solen-grey/20 pt-4">
              <div className="flex justify-between font-ui text-sm">
                <span className="text-solen-grey">Subtotal</span>
                <span className="text-solen-black">
                  PKR {orderData.subtotal.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between font-ui text-sm">
                <span className="text-solen-grey">Shipping</span>
                <span className="text-solen-black">
                  PKR {orderData.shipping_cost.toLocaleString()}
                </span>
              </div>
              {orderData.discount_amount > 0 && (
                <div className="flex justify-between font-ui text-sm">
                  <span className="text-solen-grey">Discount</span>
                  <span className="text-green-600">
                    -PKR {orderData.discount_amount.toLocaleString()}
                  </span>
                </div>
              )}
              <div className="flex justify-between border-t border-solen-grey/20 pt-2 font-heading text-lg font-bold">
                <span className="text-solen-black">Total</span>
                <span className="text-solen-black">
                  PKR {orderData.total.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Order Status Update */}
          <div className="rounded-lg border border-solen-grey/20 bg-white p-6">
            <h2 className="mb-4 font-heading text-xl font-bold text-solen-black">
              Update Status
            </h2>
            <form className="space-y-4">
              <div>
                <label className="block font-ui text-sm font-medium text-solen-black mb-1">
                  Order Status
                </label>
                <select
                  defaultValue={orderData.order_status}
                  className="w-full rounded border border-solen-grey/30 bg-white px-4 py-2 font-ui text-sm text-solen-black focus:border-solen-black focus:outline-none focus:ring-1 focus:ring-solen-black"
                >
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="processing">Processing</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
              <div>
                <label className="block font-ui text-sm font-medium text-solen-black mb-1">
                  Notes (optional)
                </label>
                <textarea
                  rows={3}
                  className="w-full rounded border border-solen-grey/30 bg-white px-4 py-2 font-ui text-sm text-solen-black focus:border-solen-black focus:outline-none focus:ring-1 focus:ring-solen-black"
                  placeholder="Add notes about this status update..."
                />
              </div>
              <Button type="submit" variant="primary" size="md">
                Update Status
              </Button>
            </form>
          </div>
        </div>

        {/* Customer & Shipping Info */}
        <div className="space-y-6">
          {/* Customer Info */}
          <div className="rounded-lg border border-solen-grey/20 bg-white p-6">
            <h2 className="mb-4 font-heading text-xl font-bold text-solen-black">
              Customer
            </h2>
            <div className="space-y-2">
              <p className="font-ui text-sm text-solen-black">{orderData.email}</p>
              {orderData.profile && (
                <p className="font-ui text-sm text-solen-grey">
                  {orderData.profile.full_name}
                </p>
              )}
            </div>
          </div>

          {/* Shipping Address */}
          <div className="rounded-lg border border-solen-grey/20 bg-white p-6">
            <h2 className="mb-4 font-heading text-xl font-bold text-solen-black">
              Shipping Address
            </h2>
            <div className="space-y-1 font-ui text-sm text-solen-black">
              <p>{shippingAddress?.full_name}</p>
              <p>{shippingAddress?.address_line1}</p>
              {shippingAddress?.address_line2 && <p>{shippingAddress.address_line2}</p>}
              <p>
                {shippingAddress?.city}
                {shippingAddress?.state && `, ${shippingAddress.state}`}
              </p>
              <p>{shippingAddress?.postal_code}</p>
              <p>{shippingAddress?.country}</p>
              {shippingAddress?.phone && (
                <p className="mt-2 text-solen-grey">Phone: {shippingAddress.phone}</p>
              )}
            </div>
          </div>

          {/* Payment Info */}
          <div className="rounded-lg border border-solen-grey/20 bg-white p-6">
            <h2 className="mb-4 font-heading text-xl font-bold text-solen-black">
              Payment
            </h2>
            <div className="space-y-2">
              <div className="flex justify-between font-ui text-sm">
                <span className="text-solen-grey">Method</span>
                <span className="text-solen-black">
                  {orderData.payment_method || 'N/A'}
                </span>
              </div>
              <div className="flex justify-between font-ui text-sm">
                <span className="text-solen-grey">Status</span>
                <Badge
                  variant={
                    orderData.payment_status === 'paid' ? 'success' : 'warning'
                  }
                >
                  {orderData.payment_status}
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
