import type { SafepayCheckoutSession } from '@/types/payment';
import { PaymentError, type SafepayEnvironment } from './types';

const SAFEPAY_CONFIG = {
  sandbox: {
    apiUrl: 'https://sandbox.api.getsafepay.com',
    checkoutUrl: 'https://sandbox.getsafepay.com',
  },
  live: {
    apiUrl: 'https://api.getsafepay.com',
    checkoutUrl: 'https://getsafepay.com',
  },
};

export async function createSafepaySession(
  orderId: string,
  amount: number,
  redirectUrl: string,
): Promise<SafepayCheckoutSession> {
  const secretKey = process.env.SAFEPAY_SECRET_KEY;
  const publicKey = process.env.SAFEPAY_PUBLIC_KEY;
  const environment =
    (process.env.SAFEPAY_ENVIRONMENT as SafepayEnvironment) || 'sandbox';

  if (!secretKey || !publicKey) {
    throw new PaymentError(
      'Safepay credentials not configured',
      'SAFEPAY_CONFIG_MISSING',
      500,
    );
  }

  const config = SAFEPAY_CONFIG[environment];

  try {
    const response = await fetch(`${config.apiUrl}/order/v1/init`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${secretKey}`,
      },
      body: JSON.stringify({
        merchant: publicKey,
        intent: 'CYBERSOURCE',
        amount,
        currency: 'PKR',
        order_id: orderId,
        redirect_url: redirectUrl,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new PaymentError(
        errorData.message || 'Safepay session creation failed',
        errorData.code || 'SAFEPAY_API_ERROR',
        response.status,
      );
    }

    const data = await response.json();

    if (!data.token) {
      throw new PaymentError(
        'Safepay did not return a session token',
        'SAFEPAY_NO_TOKEN',
        500,
      );
    }

    const checkoutUrl = `${config.checkoutUrl}/checkout/pay?tbt=${data.token}&env=${environment}`;

    return {
      token: data.token,
      redirectUrl: checkoutUrl,
      amount,
      orderId,
    };
  } catch (error) {
    if (error instanceof PaymentError) {
      throw error;
    }
    throw new PaymentError(
      `Failed to create Safepay session: ${error instanceof Error ? error.message : 'Unknown error'}`,
      'SAFEPAY_NETWORK_ERROR',
      500,
    );
  }
}
