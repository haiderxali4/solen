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

interface PasswordResetEmailProps {
  resetUrl: string;
  customerName: string;
}

export default function PasswordResetEmail({
  resetUrl,
  customerName,
}: PasswordResetEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Reset your THRIFTKICKS password</Preview>
      <Body style={main}>
        <Container style={container}>
          {/* Logo */}
          <Section style={logoSection}>
            <Text style={logo}>THRIFTKICKS</Text>
          </Section>

          {/* Header */}
          <Heading style={heading}>Reset Your Password</Heading>
          <Text style={paragraph}>Hello {customerName},</Text>
          <Text style={paragraph}>
            We received a request to reset your password. Click the button below
            to create a new password.
          </Text>

          {/* Button */}
          <Section style={buttonSection}>
            <Button style={button} href={resetUrl}>
              Reset Password
            </Button>
          </Section>

          <Text style={note}>
            If you didn&apos;t request a password reset, you can safely ignore this
            email.
          </Text>

          <Text style={note}>
            This link will expire in 24 hours for security purposes.
          </Text>

          {/* Footer */}
          <Section style={footer}>
            <Text style={footerText}>
              If the button doesn&apos;t work, copy and paste this link into your
              browser:
            </Text>
            <Text style={link}>{resetUrl}</Text>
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

const note = {
  fontSize: '14px',
  lineHeight: '20px',
  color: '#9A9A9A',
  textAlign: 'center' as const,
  margin: '8px 0',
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

const link = {
  fontSize: '11px',
  color: '#9A9A9A',
  wordBreak: 'break-all' as const,
  margin: '0 0 16px 0',
};

const footerBrand = {
  fontSize: '12px',
  color: '#0A0A0A',
  letterSpacing: '0.1em',
  marginTop: '16px',
};
