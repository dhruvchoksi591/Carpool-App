import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import DashboardView from './DashboardView'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('users')
    .select('onboarding_complete')
    .eq('id', user.id)
    .single()

  if (!profile?.onboarding_complete) redirect('/onboarding')

  return (
    <main style={{ minHeight: 'calc(100vh - var(--bar-h))', padding: '32px 24px' }}>
      <div style={{ maxWidth: 720, margin: '0 auto' }}>
        <p style={{
          fontFamily: '"Playfair Display", serif',
          fontSize: '1.6rem',
          fontWeight: 700,
          color: 'var(--text)',
          marginBottom: 4,
        }}>
          Your <span style={{ color: 'var(--accent)' }}>contacts</span>
        </p>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-mute)', marginBottom: 24 }}>
          Manage carpool requests and connections.
        </p>

        <DashboardView />
      </div>
    </main>
  )
}
