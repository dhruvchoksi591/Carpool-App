'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'

type Step = 'email' | 'otp'

export default function OtpLoginForm() {
  const router = useRouter()
  const [step, setStep] = useState<Step>('email')
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSendCode(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Enter a valid email address.')
      return
    }
    setLoading(true)
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithOtp({ email })
    setLoading(false)
    if (error) {
      setError(error.message)
      return
    }
    setStep('otp')
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (otp.length !== 6) {
      setError('Enter the 6-digit code from your email.')
      return
    }
    setLoading(true)
    const supabase = createClient()
    const { error } = await supabase.auth.verifyOtp({ email, token: otp, type: 'email' })
    setLoading(false)
    if (error) {
      setError('Invalid or expired code. Try again.')
      return
    }
    router.push('/map')
  }

  return (
    <div style={{ width: '100%', maxWidth: 400 }}>
      {step === 'email' ? (
        <form onSubmit={handleSendCode} noValidate>
          <label className={labelClass} htmlFor="email">School email address</label>
          <input
            id="email"
            type="email"
            placeholder="Your school email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            className={inputClass}
            autoComplete="email"
            autoFocus
          />
          {error && <p className={errorClass}>{error}</p>}
          <button type="submit" disabled={loading} className={btnClass}>
            {loading ? 'Sending…' : 'Send Code'}
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp} noValidate>
          <p className={hintClass}>
            We sent a 6-digit code to <strong>{email}</strong>.
          </p>
          <label className={labelClass} htmlFor="otp">Sign-in code</label>
          <input
            id="otp"
            type="text"
            inputMode="numeric"
            placeholder="6-digit code"
            value={otp}
            onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
            className={cn(inputClass, 'tracking-[0.3em] text-center text-2xl')}
            autoFocus
            maxLength={6}
          />
          {error && <p className={errorClass}>{error}</p>}
          <button type="submit" disabled={loading} className={btnClass}>
            {loading ? 'Verifying…' : 'Verify'}
          </button>
          <button
            type="button"
            onClick={() => { setStep('email'); setOtp(''); setError(null) }}
            className={ghostBtnClass}
          >
            Use a different email
          </button>
        </form>
      )}
    </div>
  )
}

const labelClass = 'block text-sm mb-1.5 text-[var(--text-dim)]'

const inputClass = cn(
  'w-full rounded-lg px-4 py-3 text-base',
  'bg-[rgba(255,255,255,0.04)] border border-[var(--border)]',
  'text-[var(--text)] placeholder:text-[var(--text-mute)]',
  'outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]',
  'transition-colors duration-150 mb-3'
)

const btnClass = cn(
  'w-full rounded-lg px-4 py-3 font-semibold text-sm',
  'bg-[var(--accent)] text-[#08090c]',
  'hover:brightness-110 active:brightness-95',
  'disabled:opacity-50 disabled:cursor-not-allowed',
  'transition-all duration-150'
)

const ghostBtnClass = cn(
  'w-full mt-2 py-2 text-sm text-[var(--text-mute)]',
  'hover:text-[var(--text-dim)] transition-colors duration-150'
)

const errorClass = 'text-sm text-red-400 mb-3'
const hintClass = 'text-sm text-[var(--text-dim)] mb-4'
