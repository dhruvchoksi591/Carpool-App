'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'

type Transport = 'car' | 'bus' | 'walking' | 'other'

type Props = {
  initialName: string
  initialGrade: number | null
  initialTransport: Transport | null
  initialAddress: string
  initialFlat: string
  initialPhone: string
}

export default function OnboardingForm({
  initialName,
  initialGrade,
  initialTransport,
  initialAddress,
  initialFlat,
  initialPhone,
}: Props) {
  const router = useRouter()
  const [name, setName] = useState(initialName)
  const [grade, setGrade] = useState<string>(initialGrade ? String(initialGrade) : '')
  const [transport, setTransport] = useState<Transport | ''>(initialTransport ?? '')
  const [address, setAddress] = useState(initialAddress)
  const [flat, setFlat] = useState(initialFlat)
  const [phone, setPhone] = useState(initialPhone)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState<'idle' | 'geocoding' | 'saving'>('idle')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (!name.trim()) return setError('Enter your full name.')
    const gradeNum = parseInt(grade, 10)
    if (!gradeNum || gradeNum < 1 || gradeNum > 13) return setError('Pick a grade from 1 to 13.')
    if (!transport) return setError('Pick how you usually get to school.')
    if (address.trim().length < 6) return setError('Enter your full home address.')

    setBusy('geocoding')
    let geocode: { lat: number; lng: number; formatted_address: string; building_name: string | null }
    try {
      const res = await fetch('/api/geocode', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address }),
      })
      const json = await res.json()
      if (!res.ok) {
        setBusy('idle')
        return setError(json.error || 'Could not geocode that address.')
      }
      geocode = json
    } catch {
      setBusy('idle')
      return setError('Network error while geocoding. Try again.')
    }

    setBusy('saving')
    try {
      const res = await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: name.trim(),
          grade: gradeNum,
          transport_default: transport,
          address_text: geocode.formatted_address,
          address_lat: geocode.lat,
          address_lng: geocode.lng,
          building_name: geocode.building_name,
          flat_number: flat.trim() || null,
          phone: phone.trim() || null,
        }),
      })
      const json = await res.json()
      if (!res.ok) {
        setBusy('idle')
        return setError(json.error || 'Could not save your profile.')
      }
    } catch {
      setBusy('idle')
      return setError('Network error while saving. Try again.')
    }

    router.push('/map')
    router.refresh()
  }

  const loading = busy !== 'idle'

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Field label="Full name">
        <input
          className={inputClass}
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="e.g. Aarav Mehta"
          autoComplete="name"
        />
      </Field>

      <Field label="Grade">
        <select
          className={cn(inputClass, 'appearance-none')}
          value={grade}
          onChange={e => setGrade(e.target.value)}
        >
          <option value="">Select grade…</option>
          {Array.from({ length: 13 }, (_, i) => i + 1).map(g => (
            <option key={g} value={g}>Grade {g}</option>
          ))}
        </select>
      </Field>

      <Field label="How do you usually get to school?">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
          {([
            { v: 'car', label: 'Car', dot: 'var(--car)' },
            { v: 'bus', label: 'Bus', dot: 'var(--bus)' },
            { v: 'walking', label: 'Walk', dot: 'var(--walk)' },
            { v: 'other', label: 'Other', dot: 'var(--other)' },
          ] as const).map(opt => {
            const selected = transport === opt.v
            return (
              <button
                type="button"
                key={opt.v}
                onClick={() => setTransport(opt.v)}
                style={{
                  padding: '12px 14px',
                  borderRadius: 10,
                  border: `1px solid ${selected ? 'var(--accent)' : 'var(--border)'}`,
                  background: selected ? 'var(--accent-glow)' : 'rgba(255,255,255,0.02)',
                  color: 'var(--text)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  fontSize: '0.92rem',
                  textAlign: 'left',
                }}
              >
                <span style={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  background: opt.dot,
                  flexShrink: 0,
                }} />
                {opt.label}
              </button>
            )
          })}
        </div>
      </Field>

      <Field label="Home address" hint="Street, area, city — used to place a dot on the map.">
        <textarea
          className={cn(inputClass, 'min-h-[72px]')}
          value={address}
          onChange={e => setAddress(e.target.value)}
          placeholder="e.g. Oberoi Heights, Carmichael Rd, Mumbai"
        />
      </Field>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <Field label="Flat # (optional)">
          <input
            className={inputClass}
            value={flat}
            onChange={e => setFlat(e.target.value)}
            placeholder="e.g. 12A"
          />
        </Field>
        <Field label="Phone (optional)">
          <input
            className={inputClass}
            value={phone}
            onChange={e => setPhone(e.target.value)}
            placeholder="+91 …"
            autoComplete="tel"
          />
        </Field>
      </div>

      {error && <p className="text-sm text-red-400 mb-3">{error}</p>}

      <button type="submit" disabled={loading} className={btnClass}>
        {busy === 'geocoding' ? 'Locating address…'
          : busy === 'saving' ? 'Saving…'
          : 'Continue to map'}
      </button>
    </form>
  )
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label style={{ display: 'block', marginBottom: 14 }}>
      <span style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-dim)', marginBottom: 6 }}>{label}</span>
      {children}
      {hint && <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-mute)', marginTop: 4 }}>{hint}</span>}
    </label>
  )
}

const inputClass = cn(
  'w-full rounded-lg px-4 py-3 text-base block',
  'bg-[rgba(255,255,255,0.04)] border border-[var(--border)]',
  'text-[var(--text)] placeholder:text-[var(--text-mute)]',
  'outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]',
  'transition-colors duration-150'
)

const btnClass = cn(
  'w-full rounded-lg px-4 py-3 font-semibold text-sm mt-2',
  'bg-[var(--accent)] text-[#08090c]',
  'hover:brightness-110 active:brightness-95',
  'disabled:opacity-50 disabled:cursor-not-allowed',
  'transition-all duration-150'
)
