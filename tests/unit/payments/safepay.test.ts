import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createSafepaySession } from '@/lib/payments/safepay'
import { PaymentError } from '@/lib/payments'
import { createPaymentSession } from '@/lib/payments'

describe('Safepay Payment', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.stubEnv('SAFEPAY_SECRET_KEY', 'test-secret-key')
    vi.stubEnv('SAFEPAY_PUBLIC_KEY', 'test-public-key')
    vi.stubEnv('SAFEPAY_ENVIRONMENT', 'sandbox')
  })

  it('createSafepaySession returns correct redirectUrl for sandbox', async () => {
    const mockToken = 'test-token-123'
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ token: mockToken }),
    })

    const session = await createSafepaySession('order-123', 5000, 'http://localhost/callback')

    expect(session.token).toBe(mockToken)
    expect(session.redirectUrl).toBe(
      `https://sandbox.getsafepay.com/checkout/pay?tbt=${mockToken}&env=sandbox`
    )
    expect(session.amount).toBe(5000)
    expect(session.orderId).toBe('order-123')

    expect(fetch).toHaveBeenCalledWith(
      'https://sandbox.api.getsafepay.com/order/v1/init',
      expect.objectContaining({
        method: 'POST',
        headers: {
          Authorization: 'Bearer test-secret-key',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          merchant: 'test-public-key',
          intent: 'CYBERSOURCE',
          amount: 5000,
          currency: 'PKR',
          order_id: 'order-123',
          redirect_url: 'http://localhost/callback',
        }),
      })
    )
  })

  it('createSafepaySession uses live URLs when environment is live', async () => {
    vi.stubEnv('SAFEPAY_ENVIRONMENT', 'live')
    const mockToken = 'live-token-456'
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ token: mockToken }),
    })

    const session = await createSafepaySession('order-456', 10000, 'http://localhost/callback')

    expect(session.redirectUrl).toBe(
      `https://getsafepay.com/checkout/pay?tbt=${mockToken}&env=live`
    )

    expect(fetch).toHaveBeenCalledWith(
      'https://api.getsafepay.com/order/v1/init',
      expect.any(Object)
    )
  })

  it('createSafepaySession throws PaymentError when credentials missing', async () => {
    vi.stubEnv('SAFEPAY_SECRET_KEY', '')

    await expect(
      createSafepaySession('order-123', 5000, 'http://localhost/callback')
    ).rejects.toThrow(PaymentError)

    await expect(
      createSafepaySession('order-123', 5000, 'http://localhost/callback')
    ).rejects.toThrow('Safepay credentials not configured')
  })

  it('createSafepaySession throws PaymentError when API returns error', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({ message: 'Invalid amount', code: 'INVALID_AMOUNT' }),
    })

    await expect(
      createSafepaySession('order-123', -100, 'http://localhost/callback')
    ).rejects.toThrow(PaymentError)

    await expect(
      createSafepaySession('order-123', -100, 'http://localhost/callback')
    ).rejects.toThrow('Invalid amount')
  })

  it('createSafepaySession throws PaymentError when token missing in response', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ status: 'success' }),
    })

    await expect(
      createSafepaySession('order-123', 5000, 'http://localhost/callback')
    ).rejects.toThrow('Safepay did not return a session token')
  })

  it('createPaymentSession for COD returns success immediately', async () => {
    const result = await createPaymentSession('cod', 'order-123', 5000, 'http://localhost/callback')

    expect(result).toEqual({
      success: true,
      transactionId: undefined,
    })
  })

  it('createPaymentSession for safepay calls createSafepaySession', async () => {
    const mockToken = 'test-token-789'
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ token: mockToken }),
    })

    const result = await createPaymentSession(
      'safepay',
      'order-789',
      7500,
      'http://localhost/callback'
    )

    expect(result.success).toBe(true)
    expect(result.sessionToken).toBe(mockToken)
    expect(result.redirectUrl).toContain('sandbox.getsafepay.com')
  })
})
