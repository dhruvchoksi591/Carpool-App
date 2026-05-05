import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Text,
  Hr,
} from '@react-email/components'

interface OtpEmailProps {
  otpCode?: string
}

export default function OtpEmail({ otpCode = '123456' }: OtpEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Your BDSIS Carpool sign-in code: {otpCode}</Preview>
      <Body style={body}>
        <Container style={container}>
          <Section style={header}>
            <Text style={schoolName}>BD Somani International School</Text>
            <Text style={appName}>🚗 BDSIS Carpool</Text>
          </Section>

          <Hr style={divider} />

          <Section style={content}>
            <Heading style={heading}>Your sign-in code</Heading>
            <Text style={subtext}>
              Use this code to sign in to BDSIS Carpool. It expires in{' '}
              <strong>10 minutes</strong>.
            </Text>

            <Section style={codeBlock}>
              <Text style={codeText}>{otpCode}</Text>
            </Section>

            <Text style={subtext}>
              Type this code on the sign-in page. Do not share it with anyone.
            </Text>
          </Section>

          <Hr style={divider} />

          <Section style={footer}>
            <Text style={footerText}>
              If you did not request this code, you can safely ignore this email.
            </Text>
            <Text style={footerText}>
              BDSIS Carpool · BD Somani International School · Mumbai
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  )
}

const body: React.CSSProperties = {
  backgroundColor: '#080c14',
  fontFamily: "'DM Sans', Arial, sans-serif",
  margin: 0,
  padding: '40px 0',
}

const container: React.CSSProperties = {
  backgroundColor: '#0d1526',
  border: '1px solid rgba(245, 166, 35, 0.2)',
  borderRadius: '12px',
  margin: '0 auto',
  maxWidth: '480px',
  overflow: 'hidden',
}

const header: React.CSSProperties = {
  padding: '28px 32px 16px',
  textAlign: 'center',
}

const schoolName: React.CSSProperties = {
  color: 'rgba(214, 200, 168, 0.5)',
  fontSize: '11px',
  letterSpacing: '0.1em',
  margin: '0 0 4px',
  textTransform: 'uppercase',
}

const appName: React.CSSProperties = {
  color: '#f5a623',
  fontSize: '22px',
  fontWeight: 700,
  margin: 0,
}

const divider: React.CSSProperties = {
  borderColor: 'rgba(245, 166, 35, 0.14)',
  margin: 0,
}

const content: React.CSSProperties = {
  padding: '32px 32px 24px',
  textAlign: 'center',
}

const heading: React.CSSProperties = {
  color: '#d6c8a8',
  fontSize: '20px',
  fontWeight: 600,
  margin: '0 0 12px',
}

const subtext: React.CSSProperties = {
  color: 'rgba(214, 200, 168, 0.68)',
  fontSize: '14px',
  lineHeight: '1.5',
  margin: '0 0 24px',
}

const codeBlock: React.CSSProperties = {
  backgroundColor: 'rgba(245, 166, 35, 0.08)',
  border: '1px solid rgba(245, 166, 35, 0.3)',
  borderRadius: '8px',
  margin: '0 0 24px',
  padding: '20px 0',
}

const codeText: React.CSSProperties = {
  color: '#f5a623',
  fontFamily: 'monospace',
  fontSize: '40px',
  fontWeight: 700,
  letterSpacing: '0.2em',
  margin: 0,
}

const footer: React.CSSProperties = {
  padding: '16px 32px 24px',
  textAlign: 'center',
}

const footerText: React.CSSProperties = {
  color: 'rgba(214, 200, 168, 0.38)',
  fontSize: '12px',
  lineHeight: '1.5',
  margin: '0 0 4px',
}
