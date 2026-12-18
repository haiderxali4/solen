import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Text,
} from '@react-email/components';

interface WelcomeEmailProps {
  customerName: string;
  shopUrl: string;
}

export default function WelcomeEmail({
  customerName,
  shopUrl,
}: WelcomeEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Welcome to THRIFTKICKS</Preview>
      <Body style={main}>
        <Container style={container}>
          {/* Logo */}
          <Section style={logoSection}>
            <Text style={logo}>THRIFTKICKS</Text>
          </Section>

          {/* Header */}
          <Heading style={heading}>Welcome to THRIFTKICKS</Heading>
          <Text style={paragraph}>Hello {customerName},</Text>
          <Text style={paragraph}>
            Thank you for joining THRIFTKICKS. We&apos;re excited to have you with us.
          </Text>

          <Text style={subheading}>What makes THRIFTKICKS special?</Text>
          <Text style={feature}>
            ✓ Carefully curated footwear collections
            <br />
            ✓ Premium quality and craftsmanship
            <br />✓ Secure and convenient shopping experience
          </Text>

          {/* Button */}
          <Section style={buttonSection}>
            <Button style={button} href={shopUrl}>
              Start Shopping
            </Button>
          </Section>

          {/* Footer */}
          <Section style={footer}>
            <Text style={footerText}>
              If you have any questions, we&apos;re here to help at support@thriftkicks.com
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

const subheading = {
  fontSize: '18px',
  fontWeight: '600',
  color: '#0A0A0A',
  textAlign: 'center' as const,
  margin: '32px 0 16px 0',
};

const feature = {
  fontSize: '14px',
  lineHeight: '24px',
  color: '#2C2C2C',
  textAlign: 'center' as const,
  margin: '0 0 32px 0',
};

const buttonSection = {
  textAlign: 'center' as const,
  margin: '32px 0',
};

const button = {
  backgroundColor: '#0A0A0A',
  borderRadius: '24px',
  color: '#FFFFFF',
  fontSize: '16px',
  fontWeight: '600',
  textDecoration: 'none',
  textAlign: 'center' as const,
  display: 'inline-block',
  padding: '14px 32px',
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
