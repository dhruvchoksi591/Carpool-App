export type UserRole = 'student' | 'parent'
export type TransportMode = 'car' | 'bus' | 'walking' | 'other'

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

export interface Database {
  public: {
    Tables: {
      users: {
        Row: UserRow
        Insert: Omit<UserRow, 'created_at' | 'display_number'>
        Update: Partial<Omit<UserRow, 'id' | 'created_at'>>
      }
    }
  }
}
