import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

/**
 * GET /api/nearby — returns students within 1km of the current user.
 * Uses Haversine formula directly in the query for accurate distance.
 *
 * Returns: { students: Array<{ id, display_number, full_name, grade, transport_default, lat, lng, distance_m, building_name?, contact_status? }> }
 */
export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Get current user's location
  const { data: me } = await supabase
    .from('users')
    .select('address_lat, address_lng')
    .eq('id', user.id)
    .single()

  if (!me || me.address_lat == null || me.address_lng == null) {
    return NextResponse.json({ error: 'Complete onboarding first' }, { status: 400 })
  }

  const myLat = Number(me.address_lat)
  const myLng = Number(me.address_lng)

  // Get all onboarded users (except self)
  const { data: allUsers, error } = await supabase
    .from('users')
    .select('id, display_number, full_name, grade, transport_default, address_lat, address_lng, building_name')
    .eq('onboarding_complete', true)
    .neq('id', user.id)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  // Calculate Haversine distance and filter within 1km
  const RADIUS_M = 1000
  const nearby = (allUsers || [])
    .map(u => {
      const lat = Number(u.address_lat)
      const lng = Number(u.address_lng)
      const distance_m = haversine(myLat, myLng, lat, lng)
      return { ...u, lat, lng, distance_m }
    })
    .filter(u => u.distance_m <= RADIUS_M)
    .sort((a, b) => a.distance_m - b.distance_m)

  // Get contact request statuses for these users
  const nearbyIds = nearby.map(u => u.id)
  const { data: contacts } = await supabase
    .from('contact_requests')
    .select('requester_id, target_id, status')
    .or(`requester_id.eq.${user.id},target_id.eq.${user.id}`)

  // Build a map of contact statuses
  const contactMap = new Map<string, { status: string; direction: 'sent' | 'received' }>()
  if (contacts) {
    for (const c of contacts) {
      if (c.requester_id === user.id && nearbyIds.includes(c.target_id)) {
        contactMap.set(c.target_id, { status: c.status, direction: 'sent' })
      } else if (c.target_id === user.id && nearbyIds.includes(c.requester_id)) {
        contactMap.set(c.requester_id, { status: c.status, direction: 'received' })
      }
    }
  }

  const students = nearby.map(u => ({
    id: u.id,
    display_number: u.display_number,
    full_name: u.full_name,
    grade: u.grade,
    transport_default: u.transport_default,
    lat: u.lat,
    lng: u.lng,
    distance_m: Math.round(u.distance_m),
    // Only show building if contact is accepted
    building_name: contactMap.get(u.id)?.status === 'accepted' ? u.building_name : null,
    contact_status: contactMap.get(u.id)?.status || null,
    contact_direction: contactMap.get(u.id)?.direction || null,
  }))

  return NextResponse.json({ students, myLat, myLng })
}

/** Haversine distance in meters */
function haversine(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180
}
