import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import type { Order } from '@/types/order'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyClient = any

interface OrderPageProps {
  params: Promise<{ id: string }>
  searchParams: Promise<{ confirmed?: string; email?: string }>
}

export default async function OrderPage({
  params,
  searchParams,
}: OrderPageProps) {
  const { id } = await params
  const { confirmed, email } = await searchParams

  const supabase: AnyClient = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Fetch order
  const { data: order, error } = await supabase
    .from('orders')
    .select(
      `
      *,
      order_items (*)
    `
    )
    .eq('id', id)
    .single()

  if (error || !order) {
    notFound()
  }

  // Authorization check
  const isOwner = user && order.user_id === user.id
  const isGuestMatch = !user && email && order.email === email

  if (!isOwner && !isGuestMatch) {
    // For guests, redirect to guest lookup
    if (!user) {
      redirect(`/orders?lookup=true`)
    }
    notFound()
  }

  const typedOrder = order as Order

  // If confirmed flag, show confirmation UI
  if (confirmed === 'true') {
    return <OrderConfirmationView order={typedOrder} />
  }

  // Otherwise show full order detail
  return <OrderDetailView order={typedOrder} />
}

function OrderConfirmationView({ order }: { order: Order }) {
  const shippingAddress =
    typeof order.shipping_address === 'object' && order.shipping_address !== null
      ? (order.shipping_address as Record<string, string>)
      : {}

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="mx-auto max-w-2xl text-center">
        {/* Success Icon */}
        <div className="mb-6 flex justify-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
            <svg
              className="h-10 w-10 text-green-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
        </div>

        <h1 className="mb-4 text-3xl font-bold">Order Confirmed!</h1>
        <p className="mb-2 text-gray-600">
          Thank you for your order. We&apos;ve received it and will process it soon.
        </p>
        <p className="mb-8 text-sm text-gray-500">
          Order Number: <strong>{order.order_number}</strong>
        </p>

        <div className="mb-8 rounded-lg border border-gray-200 bg-gray-50 p-6 text-left">
          <h2 className="mb-4 text-lg font-semibold">Order Summary</h2>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Subtotal</span>
              <span>Rs. {order.subtotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Shipping</span>
              <span>
                {order.shipping_cost === 0
                  ? 'Free'
                  : `Rs. ${order.shipping_cost.toLocaleString()}`}
              </span>
            </div>
            <div className="flex justify-between border-t border-gray-300 pt-2 text-lg font-bold">
              <span>Total</span>
              <span>Rs. {order.total.toLocaleString()}</span>
            </div>
          </div>

          <div className="mt-4 border-t border-gray-300 pt-4">
            <p className="mb-2 font-semibold">Shipping Address</p>
            <p className="text-sm text-gray-600">
              {shippingAddress.address_line1}
              {shippingAddress.address_line2 && (
                <>
                  <br />
                  {shippingAddress.address_line2}
                </>
              )}
              <br />
              {shippingAddress.city}, {shippingAddress.state}{' '}
              {shippingAddress.postal_code}
            </p>
          </div>

          <div className="mt-4 rounded bg-blue-50 p-3 text-sm text-blue-800">
            <strong>Estimated Delivery:</strong> 3-5 business days
          </div>
        </div>

        <div className="flex gap-4">
          <Link
            href={`/orders/${order.id}`}
            className="flex-1 rounded-[2px] border border-solen-stone/60 px-6 py-3 text-center font-ui text-xs uppercase tracking-[0.16em] text-solen-black hover:border-solen-black transition-colors"
          >
            View Order Details
          </Link>
          <Link
            href="/"
            className="flex-1 rounded-[2px] bg-solen-black px-6 py-3 text-center font-ui text-xs uppercase tracking-[0.16em] text-solen-off-white hover:bg-solen-charcoal transition-colors"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  )
}

function OrderDetailView({ order }: { order: Order }) {
  const shippingAddress =
    typeof order.shipping_address === 'object' && order.shipping_address !== null
      ? (order.shipping_address as Record<string, string>)
      : {}

  const statusSteps = [
    { status: 'pending', label: 'Order Placed' },
    { status: 'confirmed', label: 'Confirmed' },
    { status: 'processing', label: 'Processing' },
    { status: 'shipped', label: 'Shipped' },
    { status: 'delivered', label: 'Delivered' },
  ]

  const currentStepIndex = statusSteps.findIndex(
    (step) => step.status === order.status
  )

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="mb-2 text-3xl font-bold">Order Details</h1>
        <p className="text-gray-600">Order #{order.order_number}</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-8">
          {/* Status Timeline */}
          <div className="rounded-lg border border-gray-200 p-6">
            <h2 className="mb-4 text-lg font-semibold">Order Status</h2>
            <div className="flex items-center justify-between">
              {statusSteps.map((step, index) => (
                <div key={step.status} className="flex flex-col items-center">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full ${
                      index <= currentStepIndex
                        ? 'bg-black text-white'
                        : 'bg-gray-200 text-gray-500'
                    }`}
                  >
                    {index < currentStepIndex ? '✓' : index + 1}
                  </div>
                  <p
                    className={`mt-2 text-xs ${
                      index <= currentStepIndex
                        ? 'font-medium text-black'
                        : 'text-gray-500'
                    }`}
                  >
                    {step.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Order Items */}
          <div className="rounded-lg border border-gray-200 p-6">
            <h2 className="mb-4 text-lg font-semibold">Order Items</h2>
            <div className="space-y-4">
              {order.order_items?.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start gap-4 border-b border-gray-200 pb-4 last:border-0 last:pb-0"
                >
                  <div className="flex-1">
                    <p className="font-medium">{item.product_name}</p>
                    {item.size && (
                      <p className="text-sm text-gray-600">{item.size}</p>
                    )}
                    <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                  </div>
                  <p className="font-medium">Rs. {item.total_price.toLocaleString()}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Summary Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          <div className="rounded-lg border border-gray-200 p-6">
            <h2 className="mb-4 text-lg font-semibold">Order Summary</h2>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal</span>
                <span>Rs. {order.subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Shipping</span>
                <span>
                  {order.shipping_cost === 0
                    ? 'Free'
                    : `Rs. ${order.shipping_cost.toLocaleString()}`}
                </span>
              </div>
              <div className="flex justify-between border-t border-gray-200 pt-2 text-lg font-bold">
                <span>Total</span>
                <span>Rs. {order.total.toLocaleString()}</span>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-gray-200 p-6">
            <h2 className="mb-4 text-lg font-semibold">Shipping Address</h2>
            <p className="text-sm">
              {shippingAddress.address_line1}
              {shippingAddress.address_line2 && (
                <>
                  <br />
                  {shippingAddress.address_line2}
                </>
              )}
              <br />
              {shippingAddress.city}, {shippingAddress.state}{' '}
              {shippingAddress.postal_code}
            </p>
          </div>

          <div className="rounded-lg border border-gray-200 p-6">
            <h2 className="mb-4 text-lg font-semibold">Payment</h2>
            <p className="text-sm">
              <strong>Method:</strong>{' '}
              {order.payment_method === 'cod'
                ? 'Cash on Delivery'
                : 'Safepay (Card/Bank)'}
            </p>
            <p className="mt-2 text-sm">
              <strong>Status:</strong>{' '}
              <span
                className={`capitalize ${
                  order.payment_status === 'paid'
                    ? 'text-green-600'
                    : 'text-yellow-600'
                }`}
              >
                {order.payment_status}
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
