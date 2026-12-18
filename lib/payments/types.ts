export type {
  PaymentIntent,
  SafepayCheckoutSession,
  PaymentResult,
} from '@/types/payment';

export type SafepayEnvironment = 'sandbox' | 'live';

export interface CheckoutFormData {
  email: string;
  full_name: string;
  phone: string;
  address_line_1: string;
  address_line_2?: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  payment_method: 'cod' | 'safepay';
}

export class PaymentError extends Error {
  constructor(
    message: string,
    public code?: string,
    public statusCode?: number,
  ) {
    super(message);
    this.name = 'PaymentError';
  }
}
