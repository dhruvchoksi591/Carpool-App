export type UserRole = 'student' | 'parent'
export type TransportMode = 'car' | 'bus' | 'walking' | 'other'
export type ContactStatus = 'pending' | 'accepted' | 'rejected'

export interface UserRow {
  id: string
  email: string
  role: UserRole
  full_name: string | null
  grade: number | null
  phone: string | null
  address_text: string | null
  address_lat: number | null
  address_lng: number | null
  building_name: string | null
  flat_number: string | null
  transport_default: TransportMode | null
  display_number: number | null
  onboarding_complete: boolean
  created_at: string
}

export interface ContactRequestRow {
  id: string
  requester_id: string
  target_id: string
  status: ContactStatus
  created_at: string
  responded_at: string | null
}

export interface UserInsert {
  id: string
  email: string
  role: UserRole
  full_name?: string | null
  grade?: number | null
  phone?: string | null
  address_text?: string | null
  address_lat?: number | null
  address_lng?: number | null
  building_name?: string | null
  flat_number?: string | null
  transport_default?: TransportMode | null
  display_number?: number | null
  onboarding_complete?: boolean
  created_at?: string
}

export interface UserUpdate {
  email?: string
  role?: UserRole
  full_name?: string | null
  grade?: number | null
  phone?: string | null
  address_text?: string | null
  address_lat?: number | null
  address_lng?: number | null
  building_name?: string | null
  flat_number?: string | null
  transport_default?: TransportMode | null
  display_number?: number | null
  onboarding_complete?: boolean
}

export interface ContactRequestInsert {
  id?: string
  requester_id: string
  target_id: string
  status?: ContactStatus
  created_at?: string
  responded_at?: string | null
}

export interface ContactRequestUpdate {
  status?: ContactStatus
  responded_at?: string | null
}

export interface Database {
  public: {
    Tables: {
      users: {
        Row: UserRow
        Insert: UserInsert
        Update: UserUpdate
        Relationships: []
      }
      contact_requests: {
        Row: ContactRequestRow
        Insert: ContactRequestInsert
        Update: ContactRequestUpdate
        Relationships: []
      }
    }
    Views: Record<never, never>
    Functions: Record<never, never>
    Enums: {
      user_role: UserRole
      transport_mode: TransportMode
      contact_status: ContactStatus
    }
    CompositeTypes: Record<never, never>
  }
}
