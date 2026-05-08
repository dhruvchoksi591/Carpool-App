'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

export default function TopBar() {
  const pathname = usePathname()
  const onAuthPage = pathname === '/login' || pathname === '/onboarding'

  return (
    <header
      style={{ height: 'var(--bar-h)', background: 'var(--bar)' }}
      className={cn(
        'fixed top-0 inset-x-0 z-[1000]',
        'flex items-center px-4 gap-3',
        'border-b border-[var(--border)]',
        'backdrop-blur-sm'
      )}
    >
      <Link
        href="/map"
        className="flex items-center gap-2 no-underline"
        style={{ textDecoration: 'none' }}
      >
        <span style={{ fontSize: '1.1rem' }}>🚗</span>
        <span
          style={{
            fontFamily: '"Playfair Display", serif',
            fontWeight: 700,
            fontSize: '1rem',
            color: 'var(--text)',
            letterSpacing: '0.01em',
          }}
        >
          <span style={{ color: 'var(--accent)' }}>BDSIS</span> Carpool
        </span>
      </Link>

      {!onAuthPage && (
        <nav style={{ display: 'flex', gap: 4, marginLeft: 16 }}>
          <NavLink href="/map" active={pathname === '/map'}>Map</NavLink>
          <NavLink href="/dashboard" active={pathname.startsWith('/dashboard')}>Contacts</NavLink>
        </nav>
      )}

      {!onAuthPage && (
        <form action="/api/auth/signout" method="post" style={{ marginLeft: 'auto' }}>
          <button
            type="submit"
            style={{
              padding: '6px 12px',
              borderRadius: 8,
              background: 'transparent',
              border: '1px solid var(--border)',
              color: 'var(--text-mute)',
              cursor: 'pointer',
              fontSize: '0.78rem',
            }}
          >
            Sign out
          </button>
        </form>
      )}
    </header>
  )
}

function NavLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      style={{
        textDecoration: 'none',
        padding: '6px 12px',
        borderRadius: 8,
        fontSize: '0.85rem',
        color: active ? 'var(--accent)' : 'var(--text-dim)',
        background: active ? 'var(--accent-glow)' : 'transparent',
        transition: 'color 150ms, background 150ms',
      }}
    >
      {children}
    </Link>
  )
}
