import { Resend } from 'resend';
import { render } from '@react-email/render';
import type { Order, OrderStatus } from '@/types/order';
import type { OrderItem } from '@/types/order';
import OrderConfirmationEmail from './templates/order-confirmation';
import OrderStatusUpdateEmail from './templates/order-status-update';
import PasswordResetEmail from './templates/password-reset';
import WelcomeEmail from './templates/welcome';

const resendApiKey = process.env.RESEND_API_KEY;
const resend = resendApiKey ? new Resend(resendApiKey) : null;

const FROM_EMAIL =
  process.env.RESEND_FROM_EMAIL || 'SOLĒN <orders@solen.com>';

export const emailService = {
  async sendOrderConfirmation(
    order: Order & { order_items: OrderItem[] },
    customerEmail: string,
    customerName: string,
  ): Promise<void> {
    if (!resend) {
      console.log('[Email] Resend not configured, skipping order confirmation email');
      return;
    }
    try {
      await resend.emails.send({
        from: FROM_EMAIL,
        to: customerEmail,
        subject: `Order Confirmed #${order.order_number} - SOLĒN`,
        react: OrderConfirmationEmail({ order, customerName }),
      });
      console.log(
        `[Email] Order confirmation sent to ${customerEmail} for order ${order.order_number}`,
      );
    } catch (error) {
      console.error('[Email] Failed to send order confirmation:', error);
      // Don't throw - email failure should not block order creation
    }
  },

  async sendOrderStatusUpdate(
    order: Order,
    customerEmail: string,
    customerName: string,
    newStatus: OrderStatus,
  ): Promise<void> {
    if (!resend) {
      console.log('[Email] Resend not configured, skipping status update email');
      return;
    }
    try {
      await resend.emails.send({
        from: FROM_EMAIL,
        to: customerEmail,
        subject: `Order Update #${order.order_number} - ${newStatus.toUpperCase()} - SOLĒN`,
        react: OrderStatusUpdateEmail({ order, newStatus, customerName }),
      });
      console.log(
        `[Email] Status update sent to ${customerEmail} for order ${order.order_number}`,
      );
    } catch (error) {
      console.error('[Email] Failed to send status update:', error);
    }
  },

  async sendPasswordReset(
    resetUrl: string,
    customerEmail: string,
    customerName: string,
  ): Promise<void> {
    if (!resend) {
      console.error('[Email] Resend not configured, cannot send password reset email');
      throw new Error('Email service not configured');
    }
    try {
      await resend.emails.send({
        from: FROM_EMAIL,
        to: customerEmail,
        subject: 'Reset Your Password - SOLĒN',
        react: PasswordResetEmail({ resetUrl, customerName }),
      });
      console.log(`[Email] Password reset sent to ${customerEmail}`);
    } catch (error) {
      console.error('[Email] Failed to send password reset:', error);
      throw error; // Re-throw for password reset as user needs to know if it failed
    }
  },

  async sendWelcome(customerEmail: string, customerName: string): Promise<void> {
    if (!resend) {
      console.log('[Email] Resend not configured, skipping welcome email');
      return;
    }
    try {
      const shopUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'https://solen.com'}/shop`;
      await resend.emails.send({
        from: FROM_EMAIL,
        to: customerEmail,
        subject: 'Welcome to SOLĒN',
        react: WelcomeEmail({ customerName, shopUrl }),
      });
      console.log(`[Email] Welcome email sent to ${customerEmail}`);
    } catch (error) {
      console.error('[Email] Failed to send welcome email:', error);
      // Don't throw - welcome email failure should not block registration
    }
  },
};
