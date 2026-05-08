import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

/**
 * POST /api/contact/respond
 * Body: { request_id: string, action: 'accept' | 'reject' }
 *
 * Only the target of a pending request may respond. RLS enforces this in
 * the DB; we also validate explicitly so we can return clean errors.
 */
export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { request_id, action } = await request.json()
  if (!request_id || (action !== 'accept' && action !== 'reject')) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }

  const { data: existing } = await supabase
    .from('contact_requests')
    .select('id, target_id, status')
    .eq('id', request_id)
    .single()

  if (!existing) {
    return NextResponse.json({ error: 'Request not found' }, { status: 404 })
  }
  if (existing.target_id !== user.id) {
    return NextResponse.json({ error: 'Only the target can respond' }, { status: 403 })
  }
  if (existing.status !== 'pending') {
    return NextResponse.json({ error: 'Request already resolved' }, { status: 409 })
  }

  const newStatus = action === 'accept' ? 'accepted' : 'rejected'
  const { error } = await supabase
    .from('contact_requests')
    .update({ status: newStatus, responded_at: new Date().toISOString() })
    .eq('id', request_id)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ success: true, status: newStatus })
}
