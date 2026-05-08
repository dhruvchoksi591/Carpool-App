import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import MapView from './MapView'

export default async function MapPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('users')
    .select('id, full_name, grade, transport_default, address_lat, address_lng, onboarding_complete')
    .eq('id', user.id)
    .single()

  if (!profile?.onboarding_complete || profile.address_lat == null || profile.address_lng == null) {
    redirect('/onboarding')
  }

  return (
    <main style={{ height: 'calc(100vh - var(--bar-h))', position: 'relative' }}>
      <MapView
        myLat={Number(profile.address_lat)}
        myLng={Number(profile.address_lng)}
        myName={profile.full_name ?? 'You'}
      />
    </main>
  )
}
