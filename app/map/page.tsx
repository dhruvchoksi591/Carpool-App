import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export default async function MapPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  return (
    <main style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        gap: 16,
        padding: 32,
        textAlign: 'center',
      }}>
        <p style={{
          fontFamily: '"Playfair Display", serif',
          fontSize: '2rem',
          fontWeight: 700,
          color: 'var(--accent)',
        }}>
          🗺️ Carpool Map
        </p>
        <p style={{ color: 'var(--text-dim)', fontSize: '1rem', maxWidth: 480 }}>
          Welcome, <strong style={{ color: 'var(--text)' }}>{user.email}</strong>!
          The interactive map is coming in Phase 1 — this confirms your login is working.
        </p>
        <div style={{
          marginTop: 8,
          padding: '12px 24px',
          borderRadius: 10,
          background: 'rgba(245,166,35,0.08)',
          border: '1px solid rgba(245,166,35,0.25)',
          fontSize: '0.85rem',
          color: 'var(--text-dim)',
        }}>
          Phase 0 complete · Auth ✓ · Database ✓ · Email ✓
        </div>
        <form action="/api/auth/signout" method="post" style={{ marginTop: 16 }}>
          <button
            type="submit"
            style={{
              padding: '8px 20px',
              borderRadius: 8,
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid var(--border)',
              color: 'var(--text-dim)',
              cursor: 'pointer',
              fontSize: '0.85rem',
            }}
          >
            Sign out
          </button>
        </form>
      </div>
    </main>
  )
}
