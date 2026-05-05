import { render } from '@react-email/render'
import OtpEmail from '../emails/OtpEmail'
import { writeFileSync } from 'fs'
import { tmpdir } from 'os'
import { join } from 'path'

async function main() {
  const html = await render(<OtpEmail otpCode="847291" />)
  const outPath = join(tmpdir(), 'otp-preview.html')
  writeFileSync(outPath, html)
  console.log(`Preview written to: ${outPath}`)
  console.log('Open that file in your browser to preview the email.')
}

main().catch(console.error)
