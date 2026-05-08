import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import OnboardingForm from './OnboardingForm'

export default async function OnboardingPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('users')
    .select('onboarding_complete, full_name, grade, transport_default, address_text, flat_number, phone')
    .eq('id', user.id)
    .single()

  if (profile?.onboarding_complete) redirect('/map')

  return (
    <main style={{
      minHeight: 'calc(100vh - var(--bar-h))',
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'center',
      padding: '32px 24px',
    }}>
      <div style={{
        width: '100%',
        maxWidth: 480,
        background: 'var(--panel)',
        border: '1px solid var(--border)',
        borderRadius: 16,
        padding: '32px',
      }}>
        <p style={{
          fontFamily: '"Playfair Display", serif',
          fontSize: '1.5rem',
          fontWeight: 700,
          color: 'var(--text)',
          marginBottom: 4,
        }}>
          Welcome to <span style={{ color: 'var(--accent)' }}>BDSIS Carpool</span>
        </p>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-mute)', marginBottom: 24 }}>
          Tell us a bit about yourself so we can find students near you.
        </p>
        <OnboardingForm
          initialName={profile?.full_name ?? ''}
          initialGrade={profile?.grade ?? null}
          initialTransport={(profile?.transport_default as 'car' | 'bus' | 'walking' | 'other' | null) ?? null}
          initialAddress={profile?.address_text ?? ''}
          initialFlat={profile?.flat_number ?? ''}
          initialPhone={profile?.phone ?? ''}
        />
      </div>
    </main>
  )
}
