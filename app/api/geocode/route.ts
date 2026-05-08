import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

/**
 * POST /api/geocode
 * Body: { address: string }
 * Returns: { lat, lng, formatted_address, building_name }
 *
 * Proxies to Google Maps Geocoding API — key never exposed to browser.
 */
export async function POST(request: NextRequest) {
  // Verify user is authenticated
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const { address } = body

  if (!address || typeof address !== 'string' || address.trim().length < 5) {
    return NextResponse.json({ error: 'Address is required (min 5 chars)' }, { status: 400 })
  }

  const apiKey = process.env.GOOGLE_MAPS_API_KEY
  if (!apiKey) {
    return NextResponse.json({ error: 'Geocoding service not configured' }, { status: 500 })
  }

  const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&region=in&key=${apiKey}`

  const res = await fetch(url)
  const data = await res.json()

  if (data.status !== 'OK' || !data.results?.length) {
    return NextResponse.json(
      { error: 'Could not geocode address. Try being more specific.' },
      { status: 422 }
    )
  }

  const result = data.results[0]
  const { lat, lng } = result.geometry.location
  const formatted_address = result.formatted_address

  // Try to extract building/premise name from address components
  const buildingComponent = result.address_components?.find(
    (c: { types: string[] }) =>
      c.types.includes('premise') ||
      c.types.includes('establishment') ||
      c.types.includes('subpremise')
  )
  const building_name = buildingComponent?.long_name || null

  return NextResponse.json({ lat, lng, formatted_address, building_name })
}
