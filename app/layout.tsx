import type { Metadata } from 'next'
import './globals.css'
import TopBar from '@/components/TopBar'

export const metadata: Metadata = {
  title: 'BDSIS Carpool',
  description: 'School carpool finder for BD Somani International School, Mumbai',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <TopBar />
        <div style={{ paddingTop: 'var(--bar-h)' }}>
          {children}
        </div>
      </body>
    </html>
  )
}
