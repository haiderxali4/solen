'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useCart } from '@/lib/store/cart-context'
import type { CheckoutFormData } from '@/lib/payments/types'
import type { CartItem } from '@/types/cart'

const checkoutSchema = z.object({
  email: z.string().email('Invalid email address'),
  full_name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().min(10, 'Phone number must be at least 10 digits'),
  address_line_1: z.string().min(5, 'Address is required'),
  address_line_2: z.string().optional(),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State/Province is required'),
  postal_code: z.string().min(4, 'Postal code is required'),
  country: z.string().min(2, 'Country is required'),
  payment_method: z.enum(['cod', 'safepay']),
})

type CheckoutForm = z.infer<typeof checkoutSchema>

export default function CheckoutPage() {
  const router = useRouter()
  const { items, clearCart, subtotal } = useCart()
  const [step, setStep] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<CheckoutForm>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      payment_method: 'cod',
      country: 'Pakistan',
    },
  })

  const paymentMethod = watch('payment_method')

  const onSubmit = async (data: CheckoutForm) => {
    setIsSubmitting(true)
    setError(null)

    try {
      const orderData = {
        items: items.map((item) => ({
          product_id: item.product_id,
          variant_id: item.variant_id,
          quantity: item.quantity,
        })),
        shipping_address: {
          full_name: data.full_name,
          phone: data.phone,
          address_line_1: data.address_line_1,
          address_line_2: data.address_line_2,
          city: data.city,
          state: data.state,
          postal_code: data.postal_code,
          country: data.country,
        },
        billing_address: null,
        email: data.email,
        full_name: data.full_name,
        phone: data.phone,
        payment_method: data.payment_method,
      }

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to create order')
      }

      const result = await response.json()

      // Clear cart optimistically
      clearCart()

      if (data.payment_method === 'safepay' && result.redirectUrl) {
        // Redirect to Safepay
        window.location.href = result.redirectUrl
      } else {
        // COD — redirect to confirmation
        router.push(`/orders/${result.orderId}/confirmation?orderId=${result.orderId}`)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      setIsSubmitting(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="mb-4 text-2xl font-bold">Your cart is empty</h1>
        <p className="mb-8 text-gray-600">
          Add some items to your cart before checking out
        </p>
        <button
          onClick={() => router.push('/')}
          className="rounded bg-black px-6 py-3 text-white hover:bg-gray-800"
        >
          Continue Shopping
        </button>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="mb-8 text-3xl font-bold">Checkout</h1>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Main Form */}
        <div className="lg:col-span-2">
          {/* Step Indicator */}
          <div className="mb-8 flex items-center justify-between">
            {[1, 2, 3].map((num) => (
              <div key={num} className="flex items-center">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full ${
                    step >= num
                      ? 'bg-black text-white'
                      : 'bg-gray-200 text-gray-500'
                  }`}
                >
                  {num}
                </div>
                {num < 3 && (
                  <div
                    className={`mx-4 h-1 w-16 ${
                      step > num ? 'bg-black' : 'bg-gray-200'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmit(onSubmit)}>
            {/* Step 1: Shipping Information */}
            {step === 1 && (
              <div className="space-y-6">
                <h2 className="text-xl font-bold">Shipping Information</h2>

                <div className="space-y-4">
                  <div>
                    <label className="mb-1 block text-sm font-medium">
                      Email *
                    </label>
                    <input
                      {...register('email')}
                      type="email"
                      className="w-full rounded border border-gray-300 px-4 py-2 focus:border-black focus:outline-none"
                    />
                    {errors.email && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.email.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium">
                      Full Name *
                    </label>
                    <input
                      {...register('full_name')}
                      type="text"
                      className="w-full rounded border border-gray-300 px-4 py-2 focus:border-black focus:outline-none"
                    />
                    {errors.full_name && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.full_name.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium">
                      Phone Number *
                    </label>
                    <input
                      {...register('phone')}
                      type="tel"
                      className="w-full rounded border border-gray-300 px-4 py-2 focus:border-black focus:outline-none"
                    />
                    {errors.phone && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.phone.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium">
                      Address Line 1 *
                    </label>
                    <input
                      {...register('address_line_1')}
                      type="text"
                      className="w-full rounded border border-gray-300 px-4 py-2 focus:border-black focus:outline-none"
                    />
                    {errors.address_line_1 && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.address_line_1.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium">
                      Address Line 2
                    </label>
                    <input
                      {...register('address_line_2')}
                      type="text"
                      className="w-full rounded border border-gray-300 px-4 py-2 focus:border-black focus:outline-none"
                    />
                  </div>

                  <div className="grid gap-4 md:grid-cols-3">
                    <div>
                      <label className="mb-1 block text-sm font-medium">
                        City *
                      </label>
                      <input
                        {...register('city')}
                        type="text"
                        className="w-full rounded border border-gray-300 px-4 py-2 focus:border-black focus:outline-none"
                      />
                      {errors.city && (
                        <p className="mt-1 text-sm text-red-600">
                          {errors.city.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="mb-1 block text-sm font-medium">
                        State/Province *
                      </label>
                      <input
                        {...register('state')}
                        type="text"
                        className="w-full rounded border border-gray-300 px-4 py-2 focus:border-black focus:outline-none"
                      />
                      {errors.state && (
                        <p className="mt-1 text-sm text-red-600">
                          {errors.state.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="mb-1 block text-sm font-medium">
                        Postal Code *
                      </label>
                      <input
                        {...register('postal_code')}
                        type="text"
                        className="w-full rounded border border-gray-300 px-4 py-2 focus:border-black focus:outline-none"
                      />
                      {errors.postal_code && (
                        <p className="mt-1 text-sm text-red-600">
                          {errors.postal_code.message}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium">
                      Country *
                    </label>
                    <input
                      {...register('country')}
                      type="text"
                      className="w-full rounded border border-gray-300 px-4 py-2 focus:border-black focus:outline-none"
                    />
                    {errors.country && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.country.message}
                      </p>
                    )}
                  </div>

                  <div className="rounded border border-gray-300 bg-gray-50 p-4">
                    <p className="font-medium">Standard Delivery — Free</p>
                    <p className="text-sm text-gray-600">3-5 business days</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="w-full rounded bg-black py-3 text-white hover:bg-gray-800"
                >
                  Continue to Payment
                </button>
              </div>
            )}

            {/* Step 2: Payment Method */}
            {step === 2 && (
              <div className="space-y-6">
                <h2 className="text-xl font-bold">Payment Method</h2>

                <div className="space-y-4">
                  <label
                    className={`block cursor-pointer rounded border-2 p-4 transition ${
                      paymentMethod === 'cod'
                        ? 'border-black bg-gray-50'
                        : 'border-gray-300'
                    }`}
                  >
                    <div className="flex items-center">
                      <input
                        {...register('payment_method')}
                        type="radio"
                        value="cod"
                        className="h-4 w-4"
                      />
                      <div className="ml-4">
                        <p className="font-medium">Cash on Delivery</p>
                        <p className="text-sm text-gray-600">
                          Pay when your order arrives
                        </p>
                      </div>
                    </div>
                  </label>

                  <label
                    className={`block cursor-pointer rounded border-2 p-4 transition ${
                      paymentMethod === 'safepay'
                        ? 'border-black bg-gray-50'
                        : 'border-gray-300'
                    }`}
                  >
                    <div className="flex items-center">
                      <input
                        {...register('payment_method')}
                        type="radio"
                        value="safepay"
                        className="h-4 w-4"
                      />
                      <div className="ml-4">
                        <p className="font-medium">Pay with Safepay</p>
                        <p className="text-sm text-gray-600">
                          Secure online payment via card or bank
                        </p>
                      </div>
                    </div>
                  </label>
                </div>

                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="w-full rounded border border-gray-300 py-3 hover:bg-gray-50"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="w-full rounded bg-black py-3 text-white hover:bg-gray-800"
                  >
                    Review Order
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Review & Place Order */}
            {step === 3 && (
              <div className="space-y-6">
                <h2 className="text-xl font-bold">Review Your Order</h2>

                {error && (
                  <div className="rounded border border-red-300 bg-red-50 p-4 text-red-800">
                    {error}
                  </div>
                )}

                <div className="space-y-4 rounded border border-gray-300 p-4">
                  <div>
                    <p className="mb-2 font-medium">Shipping Address</p>
                    <p className="text-sm text-gray-600">
                      {watch('full_name')}
                      <br />
                      {watch('address_line_1')}
                      {watch('address_line_2') && (
                        <>
                          <br />
                          {watch('address_line_2')}
                        </>
                      )}
                      <br />
                      {watch('city')}, {watch('state')} {watch('postal_code')}
                      <br />
                      {watch('country')}
                      <br />
                      Phone: {watch('phone')}
                      <br />
                      Email: {watch('email')}
                    </p>
                  </div>

                  <div className="border-t border-gray-200 pt-4">
                    <p className="mb-2 font-medium">Payment Method</p>
                    <p className="text-sm text-gray-600">
                      {paymentMethod === 'cod'
                        ? 'Cash on Delivery'
                        : 'Safepay (Card/Bank)'}
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    disabled={isSubmitting}
                    className="w-full rounded border border-gray-300 py-3 hover:bg-gray-50 disabled:opacity-50"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full rounded bg-black py-3 text-white hover:bg-gray-800 disabled:opacity-50"
                  >
                    {isSubmitting ? 'Processing...' : 'Place Order'}
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="sticky top-4 rounded border border-gray-300 p-6">
            <h2 className="mb-4 text-xl font-bold">Order Summary</h2>

            <div className="space-y-4">
              {items.map((item: CartItem) => (
                <div key={item.id} className="flex gap-4">
                  <div className="flex-1">
                    <p className="font-medium">{item.product.name}</p>
                    {item.variant && (
                      <p className="text-sm text-gray-600">
                        {[item.variant.size, item.variant.color]
                          .filter(Boolean)
                          .join(' / ')}
                      </p>
                    )}
                    <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                  </div>
                  <p className="font-medium">
                    Rs.{' '}
                    {(
                      (item.variant?.price_override ?? item.product.price) *
                      item.quantity
                    ).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 space-y-2 border-t border-gray-200 pt-4">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>Rs. {subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>Free</span>
              </div>
              <div className="flex justify-between border-t border-gray-200 pt-2 text-lg font-bold">
                <span>Total</span>
                <span>Rs. {subtotal.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
