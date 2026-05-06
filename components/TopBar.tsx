'use client'

import Link from 'next/link'
import { cn } from '@/lib/utils'

export default function TopBar() {
  return (
    <header
      style={{ height: 'var(--bar-h)', background: 'var(--bar)' }}
      className={cn(
        'fixed top-0 inset-x-0 z-50',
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
    </header>
  )
}
