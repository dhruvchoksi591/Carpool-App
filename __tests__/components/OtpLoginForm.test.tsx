import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import OtpLoginForm from '@/components/OtpLoginForm'

vi.mock('@/lib/supabase/client', () => ({
  createClient: vi.fn(() => ({
    auth: {
      signInWithOtp: vi.fn().mockResolvedValue({ error: null }),
      verifyOtp: vi.fn().mockResolvedValue({ data: { user: {} }, error: null }),
    },
  })),
}))

vi.mock('next/navigation', () => ({
  useRouter: vi.fn(() => ({ push: vi.fn() })),
}))

describe('OtpLoginForm', () => {
  it('shows email input on initial render', () => {
    render(<OtpLoginForm />)
    expect(screen.getByPlaceholderText(/school email/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /send code/i })).toBeInTheDocument()
  })

  it('shows OTP input after email is submitted', async () => {
    const user = userEvent.setup()
    render(<OtpLoginForm />)
    await user.type(screen.getByPlaceholderText(/school email/i), 'student@bdsomani.com')
    await user.click(screen.getByRole('button', { name: /send code/i }))
    await waitFor(() =>
      expect(screen.getByPlaceholderText(/6-digit code/i)).toBeInTheDocument()
    )
  })

  it('shows error if email is blank on submit', async () => {
    const user = userEvent.setup()
    render(<OtpLoginForm />)
    await user.click(screen.getByRole('button', { name: /send code/i }))
    expect(screen.getByText(/enter a valid email/i)).toBeInTheDocument()
  })
})
