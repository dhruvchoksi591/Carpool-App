import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

/**
 * GET /api/contact/list
 *
 * Returns all contact requests involving the current user, joined with the
 * other party's profile fields. Building/phone are only included when the
 * request has been accepted.
 *
 * Response shape:
 *   {
 *     accepted: Contact[],          // both directions, status = accepted
 *     incoming_pending: Contact[],  // others requested you, awaiting response
 *     outgoing_pending: Contact[],  // you requested others, awaiting response
 *   }
 */
export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  type RequestRow = {
    id: string
    requester_id: string
    target_id: string
    status: 'pending' | 'accepted' | 'rejected'
    created_at: string
    responded_at: string | null
  }

  const { data: rawRequests, error } = await supabase
    .from('contact_requests')
    .select('id, requester_id, target_id, status, created_at, responded_at')
    .or(`requester_id.eq.${user.id},target_id.eq.${user.id}`)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  const requests = (rawRequests || []) as RequestRow[]

  const otherIds = Array.from(new Set(
    requests.map(r => r.requester_id === user.id ? r.target_id : r.requester_id)
  ))

  type ProfileLite = {
    id: string
    full_name: string | null
    grade: number | null
    transport_default: string | null
    display_number: number | null
    building_name: string | null
    flat_number: string | null
    phone: string | null
    email: string
  }
  const profileMap = new Map<string, ProfileLite>()
  if (otherIds.length > 0) {
    const { data: profiles } = await supabase
      .from('users')
      .select('id, full_name, grade, transport_default, display_number, building_name, flat_number, phone, email')
      .in('id', otherIds)
    for (const p of (profiles || []) as ProfileLite[]) profileMap.set(p.id, p)
  }

  const accepted: unknown[] = []
  const incoming_pending: unknown[] = []
  const outgoing_pending: unknown[] = []

  for (const r of requests) {
    const isOutgoing = r.requester_id === user.id
    const otherId = isOutgoing ? r.target_id : r.requester_id
    const p = profileMap.get(otherId)
    if (!p) continue

    const isAccepted = r.status === 'accepted'
    const entry = {
      request_id: r.id,
      status: r.status,
      direction: isOutgoing ? 'outgoing' : 'incoming',
      created_at: r.created_at,
      responded_at: r.responded_at,
      user: {
        id: p.id,
        full_name: p.full_name,
        grade: p.grade,
        transport_default: p.transport_default,
        display_number: p.display_number,
        building_name: isAccepted ? p.building_name : null,
        flat_number: isAccepted ? p.flat_number : null,
        phone: isAccepted ? p.phone : null,
        email: isAccepted ? p.email : null,
      },
    }

    if (r.status === 'accepted') accepted.push(entry)
    else if (r.status === 'pending' && isOutgoing) outgoing_pending.push(entry)
    else if (r.status === 'pending' && !isOutgoing) incoming_pending.push(entry)
  }

  return NextResponse.json({ accepted, incoming_pending, outgoing_pending })
}
