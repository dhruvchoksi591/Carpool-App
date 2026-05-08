'use client'

import { useCallback, useEffect, useState } from 'react'

type ContactUser = {
  id: string
  full_name: string | null
  grade: number | null
  transport_default: string | null
  display_number: number | null
  building_name: string | null
  flat_number: string | null
  phone: string | null
  email: string | null
}

type Contact = {
  request_id: string
  status: 'pending' | 'accepted' | 'rejected'
  direction: 'incoming' | 'outgoing'
  created_at: string
  responded_at: string | null
  user: ContactUser
}

type ListResponse = {
  accepted: Contact[]
  incoming_pending: Contact[]
  outgoing_pending: Contact[]
}

const TRANSPORT_COLOR: Record<string, string> = {
  car: 'var(--car)',
  bus: 'var(--bus)',
  walking: 'var(--walk)',
  other: 'var(--other)',
}

export default function DashboardView() {
  const [data, setData] = useState<ListResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    setError(null)
    try {
      const res = await fetch('/api/contact/list', { cache: 'no-store' })
      const json = await res.json()
      if (!res.ok) {
        setError(json.error || 'Could not load contacts.')
        return
      }
      setData(json)
    } catch {
      setError('Network error.')
    }
  }, [])

  useEffect(() => { refresh() }, [refresh])

  async function respond(request_id: string, action: 'accept' | 'reject') {
    setBusyId(request_id)
    try {
      const res = await fetch('/api/contact/respond', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ request_id, action }),
      })
      if (!res.ok) {
        const json = await res.json().catch(() => ({}))
        setError(json.error || 'Could not update request.')
      }
      await refresh()
    } finally {
      setBusyId(null)
    }
  }

  if (!data && !error) {
    return <p style={{ color: 'var(--text-mute)', fontSize: '0.9rem' }}>Loading…</p>
  }
  if (error) {
    return <p style={{ color: '#fca5a5', fontSize: '0.9rem' }}>{error}</p>
  }
  if (!data) return null

  const empty = data.accepted.length === 0 && data.incoming_pending.length === 0 && data.outgoing_pending.length === 0

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      {empty && (
        <div style={{
          background: 'var(--panel)',
          border: '1px dashed var(--border)',
          borderRadius: 14,
          padding: 24,
          textAlign: 'center',
          color: 'var(--text-dim)',
          fontSize: '0.9rem',
        }}>
          No requests or contacts yet. Open the <strong style={{ color: 'var(--text)' }}>map</strong> to find students near you.
        </div>
      )}

      {data.incoming_pending.length > 0 && (
        <Section title="Incoming requests" subtitle="Students who want to connect with you">
          {data.incoming_pending.map(c => (
            <ContactRow key={c.request_id} contact={c}>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  onClick={() => respond(c.request_id, 'accept')}
                  disabled={busyId === c.request_id}
                  style={primaryBtn}
                >
                  Accept
                </button>
                <button
                  onClick={() => respond(c.request_id, 'reject')}
                  disabled={busyId === c.request_id}
                  style={ghostBtn}
                >
                  Decline
                </button>
              </div>
            </ContactRow>
          ))}
        </Section>
      )}

      {data.outgoing_pending.length > 0 && (
        <Section title="Sent requests" subtitle="Waiting for the other student to respond">
          {data.outgoing_pending.map(c => (
            <ContactRow key={c.request_id} contact={c}>
              <span style={{ fontSize: '0.78rem', color: 'var(--accent)' }}>Pending…</span>
            </ContactRow>
          ))}
        </Section>
      )}

      {data.accepted.length > 0 && (
        <Section title="Your contacts" subtitle="Connected — building & contact details visible">
          {data.accepted.map(c => (
            <ContactRow key={c.request_id} contact={c} showDetails />
          ))}
        </Section>
      )}
    </div>
  )
}

function Section({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <section>
      <p style={{ fontSize: '0.72rem', color: 'var(--text-mute)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>
        {title}
      </p>
      {subtitle && (
        <p style={{ fontSize: '0.78rem', color: 'var(--text-mute)', marginBottom: 10 }}>{subtitle}</p>
      )}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>{children}</div>
    </section>
  )
}

function ContactRow({
  contact,
  children,
  showDetails,
}: {
  contact: Contact
  children?: React.ReactNode
  showDetails?: boolean
}) {
  const u = contact.user
  const transportKey = u.transport_default || ''
  const dot = TRANSPORT_COLOR[transportKey] || 'var(--text-mute)'
  const displayName = u.full_name || `Student #${u.display_number ?? '?'}`

  return (
    <div style={{
      background: 'var(--panel)',
      border: '1px solid var(--border)',
      borderRadius: 12,
      padding: 14,
      display: 'flex',
      gap: 12,
      alignItems: 'flex-start',
      flexWrap: 'wrap',
    }}>
      <span style={{
        width: 12,
        height: 12,
        borderRadius: '50%',
        background: dot,
        marginTop: 6,
        flexShrink: 0,
      }} />
      <div style={{ flex: 1, minWidth: 200 }}>
        <p style={{ color: 'var(--text)', fontWeight: 600, fontSize: '0.95rem' }}>{displayName}</p>
        <p style={{ color: 'var(--text-mute)', fontSize: '0.78rem' }}>
          Grade {u.grade ?? '—'} · {transportKey || '—'}
        </p>
        {showDetails && (
          <div style={{ marginTop: 6, fontSize: '0.82rem', color: 'var(--text-dim)', lineHeight: 1.5 }}>
            {u.building_name && <div>🏢 {u.building_name}{u.flat_number ? `, ${u.flat_number}` : ''}</div>}
            {u.phone && <div>📞 {u.phone}</div>}
            {u.email && <div>✉️ {u.email}</div>}
          </div>
        )}
      </div>
      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center' }}>
        {children}
      </div>
    </div>
  )
}

const primaryBtn: React.CSSProperties = {
  padding: '6px 14px',
  borderRadius: 8,
  background: 'var(--accent)',
  color: '#08090c',
  border: 'none',
  cursor: 'pointer',
  fontWeight: 600,
  fontSize: '0.82rem',
}

const ghostBtn: React.CSSProperties = {
  padding: '6px 14px',
  borderRadius: 8,
  background: 'rgba(255,255,255,0.04)',
  color: 'var(--text-dim)',
  border: '1px solid var(--border)',
  cursor: 'pointer',
  fontSize: '0.82rem',
}
