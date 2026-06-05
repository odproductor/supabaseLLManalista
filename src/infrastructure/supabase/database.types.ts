/**
 * Tipos de la base de datos (forma de las filas en Supabase).
 * En un proyecto real se generan con `supabase gen types typescript`.
 */
export type UserRow = {
  id: string
  national_id: string
  full_name: string
  email: string
  phone: string
  age: number
  marital_status: 'single' | 'married' | 'free_union' | 'divorced' | 'widowed'
  education_level: 'primary' | 'secondary' | 'technical' | 'university' | 'postgraduate'
  dependents: number
  employment_status: 'employed' | 'self_employed' | 'unemployed' | 'retired'
  employment_years: number
  housing_status: 'own' | 'mortgaged' | 'rented' | 'family'
  monthly_income: number
  other_income: number
  monthly_expenses: number
  existing_debt: number
  savings: number
  credit_score: number
  active_credit_lines: number
  late_payments_last_12m: number
  has_bankruptcy: boolean
  requested_amount: number
  loan_term_months: number
  created_at: string
  updated_at: string
}

export type AssessmentRow = {
  id: string
  user_id: string
  verdict: 'approve' | 'review' | 'reject'
  risk_level: 'low' | 'medium' | 'high'
  score: number
  reasoning: string
  key_factors: string[]
  max_recommended_amount: number
  model: string
  created_at: string
}

export interface Database {
  public: {
    Tables: {
      users: {
        Row: UserRow
        Insert: Omit<UserRow, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<UserRow, 'id' | 'created_at' | 'updated_at'>>
        Relationships: []
      }
      risk_assessments: {
        Row: AssessmentRow
        Insert: Omit<AssessmentRow, 'id' | 'created_at'>
        Update: Partial<Omit<AssessmentRow, 'id' | 'created_at'>>
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}
