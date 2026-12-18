import type { PaymentResult } from '@/types/payment';
import { createSafepaySession } from './safepay';

export async function createPaymentSession(
  method: 'cod' | 'safepay',
  orderId: string,
  amount: number,
  redirectUrl: string,
): Promise<PaymentResult> {
  if (method === 'cod') {
    // COD requires no payment session
    return {
      success: true,
      transactionId: undefined,
    };
  }

  if (method === 'safepay') {
    const session = await createSafepaySession(orderId, amount, redirectUrl);
    return {
      success: true,
      redirectUrl: session.redirectUrl,
      sessionToken: session.token,
    };
  }

  throw new Error(`Unsupported payment method: ${method}`);
}

export { createSafepaySession } from './safepay';
export { PaymentError } from './types';
export type { CheckoutFormData, SafepayEnvironment } from './types';
