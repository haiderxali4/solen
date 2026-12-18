import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Text,
  Row,
  Column,
} from '@react-email/components';
import type { Order, OrderItem } from '@/types/order';

interface OrderConfirmationEmailProps {
  order: Order & { order_items: OrderItem[] };
  customerName: string;
}

export default function OrderConfirmationEmail({
  order,
  customerName,
}: OrderConfirmationEmailProps) {
  const shippingAddress =
    typeof order.shipping_address === 'string'
      ? JSON.parse(order.shipping_address)
      : order.shipping_address;

  return (
    <Html>
      <Head />
      <Preview>Your THRIFTKICKS order #{order.order_number} has been confirmed</Preview>
      <Body style={main}>
        <Container style={container}>
          {/* Logo */}
          <Section style={logoSection}>
            <Text style={logo}>THRIFTKICKS</Text>
          </Section>

          {/* Header */}
          <Heading style={heading}>Order Confirmed</Heading>
          <Text style={paragraph}>
            Thank you, {customerName}. We&apos;ve received your order and will notify
            you when it ships.
          </Text>

          {/* Order Number */}
          <Section style={orderNumberSection}>
            <Text style={orderNumberLabel}>Order Number</Text>
            <Text style={orderNumber}>#{order.order_number}</Text>
          </Section>

          {/* Order Items */}
          <Section style={itemsSection}>
            <Text style={sectionHeading}>Order Details</Text>
            {order.order_items.map((item, index) => (
              <Row key={index} style={itemRow}>
                <Column style={itemName}>
                  <Text style={itemText}>
                    {item.product_name}
                    {item.size && ` - ${item.size}`}
                  </Text>
                  <Text style={itemQuantity}>Qty: {item.quantity}</Text>
                </Column>
                <Column style={itemPrice}>
                  <Text style={itemText}>
                    PKR {((item.unit_price * item.quantity) / 100).toLocaleString()}
                  </Text>
                </Column>
              </Row>
            ))}
          </Section>

          {/* Totals */}
          <Section style={totalsSection}>
            <Row style={totalRow}>
              <Column>
                <Text style={totalLabel}>Subtotal</Text>
              </Column>
              <Column>
                <Text style={totalValue}>
                  PKR {(order.subtotal / 100).toLocaleString()}
                </Text>
              </Column>
            </Row>
            <Row style={totalRow}>
              <Column>
                <Text style={totalLabel}>Shipping</Text>
              </Column>
              <Column>
                <Text style={totalValue}>
                  {order.shipping_cost === 0
                    ? 'Free'
                    : `PKR ${(order.shipping_cost / 100).toLocaleString()}`}
                </Text>
              </Column>
            </Row>
            {order.tax > 0 && (
              <Row style={totalRow}>
                <Column>
                  <Text style={totalLabel}>Tax</Text>
                </Column>
                <Column>
                  <Text style={totalValue}>
                    PKR {(order.tax / 100).toLocaleString()}
                  </Text>
                </Column>
              </Row>
            )}
            <Row style={totalRowFinal}>
              <Column>
                <Text style={totalLabelFinal}>Total</Text>
              </Column>
              <Column>
                <Text style={totalValueFinal}>
                  PKR {(order.total / 100).toLocaleString()}
                </Text>
              </Column>
            </Row>
          </Section>

          {/* Shipping Address */}
          <Section style={addressSection}>
            <Text style={sectionHeading}>Shipping Address</Text>
            <Text style={addressText}>
              {shippingAddress.full_name}
              <br />
              {shippingAddress.address_line_1}
              {shippingAddress.address_line_2 && (
                <>
                  <br />
                  {shippingAddress.address_line_2}
                </>
              )}
              <br />
              {shippingAddress.city}, {shippingAddress.state}{' '}
              {shippingAddress.postal_code}
              <br />
              {shippingAddress.country}
              <br />
              {shippingAddress.phone}
            </Text>
          </Section>

          {/* Footer */}
          <Section style={footer}>
            <Text style={footerText}>
              Estimated delivery: 5-7 business days
            </Text>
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
  margin: '0 0 32px 0',
};

const orderNumberSection = {
  textAlign: 'center' as const,
  padding: '24px',
  backgroundColor: '#F7F5F2',
  borderRadius: '8px',
  marginBottom: '32px',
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

const itemsSection = {
  marginBottom: '32px',
};

const sectionHeading = {
  fontSize: '14px',
  fontWeight: '600',
  textTransform: 'uppercase' as const,
  letterSpacing: '0.1em',
  color: '#0A0A0A',
  margin: '0 0 16px 0',
};

const itemRow = {
  borderBottom: '1px solid #F7F5F2',
  paddingTop: '16px',
  paddingBottom: '16px',
};

const itemName = {
  width: '70%',
};

const itemPrice = {
  width: '30%',
  textAlign: 'right' as const,
};

const itemText = {
  fontSize: '14px',
  color: '#2C2C2C',
  margin: '0 0 4px 0',
};

const itemQuantity = {
  fontSize: '12px',
  color: '#9A9A9A',
  margin: '0',
};

const totalsSection = {
  marginBottom: '32px',
  paddingTop: '16px',
};

const totalRow = {
  paddingTop: '8px',
  paddingBottom: '8px',
};

const totalRowFinal = {
  paddingTop: '16px',
  borderTop: '2px solid #0A0A0A',
  marginTop: '8px',
};

const totalLabel = {
  fontSize: '14px',
  color: '#2C2C2C',
  margin: '0',
};

const totalValue = {
  fontSize: '14px',
  color: '#2C2C2C',
  textAlign: 'right' as const,
  margin: '0',
};

const totalLabelFinal = {
  fontSize: '16px',
  fontWeight: '600',
  color: '#0A0A0A',
  margin: '0',
};

const totalValueFinal = {
  fontSize: '16px',
  fontWeight: '600',
  color: '#0A0A0A',
  textAlign: 'right' as const,
  margin: '0',
};

const addressSection = {
  marginBottom: '32px',
};

const addressText = {
  fontSize: '14px',
  lineHeight: '20px',
  color: '#2C2C2C',
  margin: '0',
};

const footer = {
  borderTop: '1px solid #F7F5F2',
  paddingTop: '24px',
  textAlign: 'center' as const,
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
