/**
 * Renders OtpEmail.tsx to plain HTML with Supabase's `{{ .Token }}` placeholder
 * substituted for the OTP code. Output goes to:
 *   supabase/email-templates/magic-link.html
 *
 * Usage:
 *   pnpm dlx tsx scripts/render-supabase-template.tsx
 */
import { render } from '@react-email/render'
import { writeFileSync, mkdirSync } from 'fs'
import { dirname, join } from 'path'
import OtpEmail from '../emails/OtpEmail'

async function main() {
  const html = await render(
    // The string is passed through unmodified by react-email's renderer,
    // so Supabase will see and substitute `{{ .Token }}` at send time.
    OtpEmail({ otpCode: '{{ .Token }}' })
  )

  const outPath = join(__dirname, '..', 'supabase', 'email-templates', 'magic-link.html')
  mkdirSync(dirname(outPath), { recursive: true })
  writeFileSync(outPath, html)
  console.log(`Wrote ${outPath} (${html.length} bytes)`)
}

main().catch(err => { console.error(err); process.exit(1) })
