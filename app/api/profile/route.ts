import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

/**
 * POST /api/profile — create or update user profile (onboarding + edits)
 * Body: { full_name, grade, transport_default, address_text, address_lat, address_lng, building_name, flat_number?, phone? }
 */
export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const { full_name, grade, transport_default, address_text, address_lat, address_lng, building_name, flat_number, phone } = body

  // Validate required fields
  if (!full_name || !grade || !transport_default || !address_text || address_lat == null || address_lng == null) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  if (grade < 1 || grade > 13) {
    return NextResponse.json({ error: 'Grade must be between 1 and 13' }, { status: 400 })
  }

  // Check if user row already exists
  const { data: existing } = await supabase
    .from('users')
    .select('id')
    .eq('id', user.id)
    .single()

  if (existing) {
    // Update existing row
    const { error } = await supabase
      .from('users')
      .update({
        full_name,
        grade,
        transport_default,
        address_text,
        address_lat,
        address_lng,
        building_name: building_name || null,
        flat_number: flat_number || null,
        phone: phone || null,
        onboarding_complete: true,
      })
      .eq('id', user.id)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }
  } else {
    // Insert new row
    const { error } = await supabase
      .from('users')
      .insert({
        id: user.id,
        email: user.email!,
        role: 'student' as const,
        full_name,
        grade,
        transport_default,
        address_text,
        address_lat,
        address_lng,
        building_name: building_name || null,
        flat_number: flat_number || null,
        phone: phone || null,
        onboarding_complete: true,
      })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }
  }

  return NextResponse.json({ success: true })
}

/**
 * GET /api/profile — get current user's profile
 */
export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', user.id)
    .single()

  if (error || !data) {
    return NextResponse.json({ profile: null })
  }

  return NextResponse.json({ profile: data })
}
