import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

/**
 * POST /api/contact/request
 * Body: { target_id: string }
 *
 * Sends a contact request to another user. Once accepted, both users
 * can see each other's building name and phone.
 */
export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { target_id } = await request.json()

  if (!target_id || target_id === user.id) {
    return NextResponse.json({ error: 'Invalid target' }, { status: 400 })
  }

  // Check target exists
  const { data: target } = await supabase
    .from('users')
    .select('id')
    .eq('id', target_id)
    .single()

  if (!target) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 })
  }

  // Check if request already exists (in either direction)
  const { data: existingRaw } = await supabase
    .from('contact_requests')
    .select('id, status')
    .or(`and(requester_id.eq.${user.id},target_id.eq.${target_id}),and(requester_id.eq.${target_id},target_id.eq.${user.id})`)
    .limit(1)
    .maybeSingle()

  const existing = existingRaw as { id: string; status: 'pending' | 'accepted' | 'rejected' } | null

  if (existing) {
    if (existing.status === 'accepted') {
      return NextResponse.json({ error: 'Already connected' }, { status: 409 })
    }
    if (existing.status === 'pending') {
      return NextResponse.json({ error: 'Request already pending' }, { status: 409 })
    }
    // If rejected, allow re-requesting by deleting old and creating new
    await supabase.from('contact_requests').delete().eq('id', existing.id)
  }

  const { error } = await supabase
    .from('contact_requests')
    .insert({ requester_id: user.id, target_id })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ success: true, message: 'Contact request sent' })
}
