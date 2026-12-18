export interface PaymentIntent {
  id: string
  amount: number
  currency: string
  status: string
  metadata: Record<string, string>
}

export interface SafepayCheckoutSession {
  token: string
  redirectUrl: string
  amount: number
  orderId: string
}

export interface PaymentResult {
  success: boolean
  transactionId?: string
  redirectUrl?: string
  sessionToken?: string
  error?: string
}
