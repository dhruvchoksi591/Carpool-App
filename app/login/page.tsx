import OtpLoginForm from '@/components/OtpLoginForm'

export default function LoginPage() {
  return (
    <main style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
    }}>
      <div style={{
        width: '100%',
        maxWidth: 420,
        background: 'var(--panel)',
        border: '1px solid var(--border)',
        borderRadius: 16,
        padding: '40px 32px',
      }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <p style={{
            fontFamily: '"Playfair Display", serif',
            fontSize: '1.5rem',
            fontWeight: 700,
            color: 'var(--text)',
            marginBottom: 4,
          }}>
            🚗 <span style={{ color: 'var(--accent)' }}>BDSIS</span> Carpool
          </p>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-mute)' }}>
            BD Somani International School
          </p>
        </div>
        <OtpLoginForm />
      </div>
    </main>
  )
}
