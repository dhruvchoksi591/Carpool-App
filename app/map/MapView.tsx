'use client'

import dynamic from 'next/dynamic'
import { useCallback, useEffect, useState } from 'react'

const LeafletMap = dynamic(() => import('./LeafletMap'), {
  ssr: false,
  loading: () => (
    <div style={{
      position: 'absolute',
      inset: 0,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: 'var(--text-dim)',
    }}>
      Loading map…
    </div>
  ),
})

export type Student = {
  id: string
  display_number: number | null
  full_name: string | null
  grade: number | null
  transport_default: 'car' | 'bus' | 'walking' | 'other' | null
  lat: number
  lng: number
  distance_m: number
  building_name: string | null
  contact_status: 'pending' | 'accepted' | 'rejected' | null
  contact_direction: 'sent' | 'received' | null
}

type Props = { myLat: number; myLng: number; myName: string }

export default function MapView({ myLat, myLng, myName }: Props) {
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selected, setSelected] = useState<Student | null>(null)
  const [actionMsg, setActionMsg] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/nearby', { cache: 'no-store' })
      const json = await res.json()
      if (!res.ok) {
        setError(json.error || 'Could not load nearby students.')
        setStudents([])
      } else {
        setStudents(json.students || [])
      }
    } catch {
      setError('Network error.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { refresh() }, [refresh])

  async function handleRequestContact(targetId: string) {
    setActionMsg(null)
    const res = await fetch('/api/contact/request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ target_id: targetId }),
    })
    const json = await res.json()
    if (!res.ok) {
      setActionMsg(json.error || 'Could not send request.')
      return
    }
    setActionMsg('Request sent ✓')
    await refresh()
    setSelected(prev => prev && students.find(s => s.id === prev.id) ? prev : null)
  }

  return (
    <>
      <LeafletMap
        myLat={myLat}
        myLng={myLng}
        myName={myName}
        students={students}
        onSelect={s => { setActionMsg(null); setSelected(s) }}
      />

      <div style={{
        position: 'absolute',
        top: 12,
        left: 12,
        zIndex: 500,
        display: 'flex',
        gap: 8,
        alignItems: 'center',
        background: 'var(--panel)',
        border: '1px solid var(--border)',
        borderRadius: 10,
        padding: '8px 12px',
        fontSize: '0.85rem',
        color: 'var(--text-dim)',
      }}>
        {loading
          ? 'Loading nearby…'
          : error
            ? <span style={{ color: '#fca5a5' }}>{error}</span>
            : `${students.length} student${students.length === 1 ? '' : 's'} within 1 km`}
      </div>

      <Legend />

      {selected && (
        <DetailPanel
          student={selected}
          onClose={() => { setSelected(null); setActionMsg(null) }}
          onRequest={handleRequestContact}
          actionMsg={actionMsg}
        />
      )}
    </>
  )
}

function Legend() {
  const items = [
    { label: 'Car', color: 'var(--car)' },
    { label: 'Bus', color: 'var(--bus)' },
    { label: 'Walk', color: 'var(--walk)' },
    { label: 'Other', color: 'var(--other)' },
    { label: 'You', color: 'var(--accent)' },
  ]
  return (
    <div style={{
      position: 'absolute',
      bottom: 12,
      left: 12,
      zIndex: 500,
      background: 'var(--panel)',
      border: '1px solid var(--border)',
      borderRadius: 10,
      padding: '10px 12px',
      display: 'flex',
      gap: 12,
      flexWrap: 'wrap',
      fontSize: '0.78rem',
      color: 'var(--text-dim)',
    }}>
      {items.map(i => (
        <span key={i.label} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 10, height: 10, borderRadius: '50%', background: i.color, display: 'inline-block' }} />
          {i.label}
        </span>
      ))}
    </div>
  )
}

function transportLabel(t: Student['transport_default']) {
  if (t === 'car') return 'Car'
  if (t === 'bus') return 'Bus'
  if (t === 'walking') return 'Walking'
  if (t === 'other') return 'Other'
  return '—'
}

function statusLabel(s: Student): { label: string; color: string } | null {
  if (!s.contact_status) return null
  if (s.contact_status === 'accepted') return { label: 'Connected ✓', color: 'var(--bus)' }
  if (s.contact_status === 'pending') {
    return s.contact_direction === 'sent'
      ? { label: 'Request sent · waiting', color: 'var(--accent)' }
      : { label: 'They want to connect', color: 'var(--accent)' }
  }
  return { label: 'Request declined', color: 'var(--text-mute)' }
}

function DetailPanel({
  student,
  onClose,
  onRequest,
  actionMsg,
}: {
  student: Student
  onClose: () => void
  onRequest: (id: string) => void
  actionMsg: string | null
}) {
  const status = statusLabel(student)
  const canRequest = !student.contact_status || student.contact_status === 'rejected'
  const distanceKm = (student.distance_m / 1000).toFixed(2)
  const displayName = student.full_name || `Student #${student.display_number ?? '?'}`

  return (
    <div style={{
      position: 'absolute',
      top: 12,
      right: 12,
      zIndex: 600,
      width: 'min(320px, calc(100vw - 24px))',
      background: 'var(--panel)',
      border: '1px solid var(--border-hi)',
      borderRadius: 14,
      padding: '18px 18px 16px',
      backdropFilter: 'blur(8px)',
    }}>
      <button
        onClick={onClose}
        style={{
          position: 'absolute',
          top: 8,
          right: 10,
          background: 'transparent',
          border: 'none',
          color: 'var(--text-mute)',
          cursor: 'pointer',
          fontSize: '1.1rem',
        }}
        aria-label="Close"
      >×</button>

      <p style={{
        fontFamily: '"Playfair Display", serif',
        fontSize: '1.15rem',
        fontWeight: 700,
        color: 'var(--text)',
        marginBottom: 4,
      }}>
        {displayName}
      </p>
      <p style={{ fontSize: '0.8rem', color: 'var(--text-mute)', marginBottom: 12 }}>
        Grade {student.grade ?? '—'} · {transportLabel(student.transport_default)} · {distanceKm} km away
      </p>

      {student.building_name && (
        <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)', marginBottom: 12 }}>
          Building: <strong style={{ color: 'var(--text)' }}>{student.building_name}</strong>
        </p>
      )}

      {status && (
        <p style={{ fontSize: '0.8rem', color: status.color, marginBottom: 12 }}>
          {status.label}
        </p>
      )}

      {canRequest && (
        <button
          onClick={() => onRequest(student.id)}
          style={{
            width: '100%',
            padding: '10px 14px',
            borderRadius: 10,
            background: 'var(--accent)',
            color: '#08090c',
            border: 'none',
            cursor: 'pointer',
            fontWeight: 600,
            fontSize: '0.88rem',
          }}
        >
          Request contact
        </button>
      )}

      {actionMsg && (
        <p style={{ fontSize: '0.78rem', color: 'var(--text-dim)', marginTop: 8 }}>
          {actionMsg}
        </p>
      )}
    </div>
  )
}
