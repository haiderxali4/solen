import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Text,
} from '@react-email/components';
import type { Order, OrderStatus } from '@/types/order';

interface OrderStatusUpdateEmailProps {
  order: Order;
  newStatus: OrderStatus;
  customerName: string;
}

const STATUS_MESSAGES: Record<OrderStatus, { title: string; message: string }> =
  {
    pending: {
      title: 'Order Pending',
      message: 'Your order is awaiting confirmation.',
    },
    confirmed: {
      title: 'Order Confirmed',
      message: 'Your order has been confirmed and is being prepared.',
    },
    processing: {
      title: 'Order Processing',
      message: 'Your order is being prepared for shipment.',
    },
    shipped: {
      title: 'Order Shipped',
      message:
        'Your order has been shipped and is on its way to you. You will receive it within 5-7 business days.',
    },
    delivered: {
      title: 'Order Delivered',
      message: 'Your order has been delivered. We hope you enjoy your purchase!',
    },
    cancelled: {
      title: 'Order Cancelled',
      message:
        'Your order has been cancelled. If you did not request this, please contact us immediately.',
    },
  };

export default function OrderStatusUpdateEmail({
  order,
  newStatus,
  customerName,
}: OrderStatusUpdateEmailProps) {
  const statusInfo = STATUS_MESSAGES[newStatus];

  return (
    <Html>
      <Head />
      <Preview>
        Your THRIFTKICKS order #{order.order_number} - {statusInfo.title}
      </Preview>
      <Body style={main}>
        <Container style={container}>
          {/* Logo */}
          <Section style={logoSection}>
            <Text style={logo}>THRIFTKICKS</Text>
          </Section>

          {/* Header */}
          <Heading style={heading}>{statusInfo.title}</Heading>
          <Text style={paragraph}>Hello {customerName},</Text>
          <Text style={paragraph}>{statusInfo.message}</Text>

          {/* Order Number */}
          <Section style={orderNumberSection}>
            <Text style={orderNumberLabel}>Order Number</Text>
            <Text style={orderNumber}>#{order.order_number}</Text>
          </Section>

          {/* Status Badge */}
          <Section style={statusSection}>
            <Text style={statusBadge}>{newStatus.toUpperCase()}</Text>
          </Section>

          {/* Footer */}
          <Section style={footer}>
            <Text style={footerText}>
              If you have any questions, please contact us at support@thriftkicks.com
            </Text>
            <Text style={footerBrand}>THRIFTKICKS — Curated Sneakers &amp; Streetwear Footwear.</Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

// Styles
const main = {
  backgroundColor: '#F7F5F2',
  fontFamily:
    '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
};

const container = {
  margin: '0 auto',
  padding: '40px 20px',
  maxWidth: '600px',
  backgroundColor: '#FFFFFF',
};

const logoSection = {
  textAlign: 'center' as const,
  marginBottom: '32px',
};

const logo = {
  fontSize: '24px',
  fontWeight: '300',
  letterSpacing: '0.2em',
  color: '#0A0A0A',
  margin: '0',
};

const heading = {
  fontSize: '28px',
  fontWeight: '600',
  color: '#0A0A0A',
  textAlign: 'center' as const,
  margin: '0 0 16px 0',
};

const paragraph = {
  fontSize: '16px',
  lineHeight: '24px',
  color: '#2C2C2C',
  textAlign: 'center' as const,
  margin: '0 0 16px 0',
};

const orderNumberSection = {
  textAlign: 'center' as const,
  padding: '24px',
  backgroundColor: '#F7F5F2',
  borderRadius: '8px',
  marginBottom: '24px',
  marginTop: '32px',
};

const orderNumberLabel = {
  fontSize: '12px',
  textTransform: 'uppercase' as const,
  letterSpacing: '0.1em',
  color: '#9A9A9A',
  margin: '0 0 8px 0',
};

const orderNumber = {
  fontSize: '20px',
  fontWeight: '600',
  color: '#0A0A0A',
  margin: '0',
};

const statusSection = {
  textAlign: 'center' as const,
  marginBottom: '32px',
};

const statusBadge = {
  display: 'inline-block',
  padding: '8px 16px',
  backgroundColor: '#0A0A0A',
  color: '#FFFFFF',
  fontSize: '12px',
  fontWeight: '600',
  letterSpacing: '0.1em',
  borderRadius: '4px',
};

const footer = {
  borderTop: '1px solid #F7F5F2',
  paddingTop: '24px',
  textAlign: 'center' as const,
  marginTop: '32px',
};

const footerText = {
  fontSize: '12px',
  color: '#9A9A9A',
  margin: '0 0 8px 0',
};

const footerBrand = {
  fontSize: '12px',
  color: '#0A0A0A',
  letterSpacing: '0.1em',
  marginTop: '16px',
};
