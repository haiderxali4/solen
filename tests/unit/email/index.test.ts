import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { Order } from '@/types/order'

// Create a mock send function
const mockSend = vi.fn().mockResolvedValue({ id: 'test-email-id' })

// Mock Resend as a proper class
class MockResend {
  emails = {
    send: mockSend,
  }
}

vi.mock('resend', () => ({
  Resend: MockResend,
}))

// Mock React Email render
vi.mock('@react-email/render', () => ({
  render: vi.fn().mockResolvedValue('<html>test email</html>'),
}))

describe('Email Service', () => {
  const mockOrder: Order & { order_items: Array<{ id: string; order_id: string; product_id: string; variant_id: string | null; product_name: string; product_sku: string; size: string | null; quantity: number; unit_price: number; total_price: number }> } = {
    id: 'order-123',
    order_number: 'ORD-123456',
    user_id: 'user-123',
    status: 'confirmed',
    payment_status: 'unpaid',
    payment_method: 'cod',
    subtotal: 5000,
    shipping_cost: 0,
    tax: 0,
    discount: 0,
    total: 5000,
    currency: 'PKR',
    shipping_address: {
      full_name: 'John Doe',
      phone: '+92300000000',
      address_line_1: '123 Test St',
      city: 'Karachi',
      state: 'Sindh',
      postal_code: '75500',
      country: 'Pakistan',
    },
    notes: null,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    order_items: [
      {
        id: 'item-1',
        order_id: 'order-123',
        product_id: 'product-1',
        variant_id: null,
        product_name: 'Test Product',
        product_sku: 'SKU-001',
        size: 'EU 42',
        quantity: 1,
        unit_price: 5000,
        total_price: 5000,
      },
    ],
  }

  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubEnv('RESEND_API_KEY', 'test-api-key')
    vi.stubEnv('RESEND_FROM_EMAIL', 'noreply@test.com')
  })

  it('sendOrderConfirmation calls resend.emails.send with correct subject', async () => {
    const { emailService } = await import('@/lib/email')

    await emailService.sendOrderConfirmation(
      mockOrder,
      'customer@example.com',
      'John Doe'
    )

    expect(mockSend).toHaveBeenCalledOnce()
    const callArgs = mockSend.mock.calls[0][0]
    expect(callArgs.to).toBe('customer@example.com')
    expect(callArgs.subject).toContain('ORD-123456')
  })

  it('sendOrderStatusUpdate calls resend.emails.send with status update subject', async () => {
    const { emailService } = await import('@/lib/email')

    await emailService.sendOrderStatusUpdate(
      mockOrder,
      'customer@example.com',
      'John Doe',
      'shipped'
    )

    expect(mockSend).toHaveBeenCalledOnce()
    const callArgs = mockSend.mock.calls[0][0]
    expect(callArgs.to).toBe('customer@example.com')
    expect(callArgs.subject).toContain('ORD-123456')
  })

  it('sendPasswordReset calls resend.emails.send with reset subject', async () => {
    const { emailService } = await import('@/lib/email')

    await emailService.sendPasswordReset(
      'https://example.com/reset',
      'user@example.com',
      'Jane Doe'
    )

    expect(mockSend).toHaveBeenCalledOnce()
    const callArgs = mockSend.mock.calls[0][0]
    expect(callArgs.to).toBe('user@example.com')
    expect(callArgs.subject).toContain('Password')
  })

  it('sendWelcome calls resend.emails.send with welcome subject', async () => {
    const { emailService } = await import('@/lib/email')
    vi.stubEnv('NEXT_PUBLIC_APP_URL', 'https://solen.com')

    await emailService.sendWelcome('newuser@example.com', 'Alice Smith')

    expect(mockSend).toHaveBeenCalledOnce()
    const callArgs = mockSend.mock.calls[0][0]
    expect(callArgs.to).toBe('newuser@example.com')
    expect(callArgs.subject).toContain('Welcome')
  })

  it('handles missing RESEND_API_KEY gracefully', async () => {
    vi.stubEnv('RESEND_API_KEY', '')
    const { emailService } = await import('@/lib/email')

    // Should not throw
    await expect(
      emailService.sendOrderConfirmation(mockOrder, 'customer@example.com', 'John Doe')
    ).resolves.toBeUndefined()
  })

  it('catches and logs email sending errors without throwing', async () => {
    // Mock a failure
    mockSend.mockRejectedValueOnce(new Error('Network error'))
    const { emailService } = await import('@/lib/email')

    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

    // Should not throw
    await expect(
      emailService.sendOrderConfirmation(mockOrder, 'customer@example.com', 'John Doe')
    ).resolves.toBeUndefined()

    expect(consoleSpy).toHaveBeenCalled()
    consoleSpy.mockRestore()
  })
})
