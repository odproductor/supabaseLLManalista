import type { SupabaseClient } from '@supabase/supabase-js'
import type { IAssessmentRepository } from '@/domain/repositories/assessment.repository'
import type { RiskAssessment, RiskAssessmentResult } from '@/domain/entities/risk-assessment'
import type { Database } from './database.types'
import { assessmentMapper } from './mappers'

const TABLE = 'risk_assessments'

/** Implementación del repositorio de evaluaciones sobre Supabase/Postgres. */
export class SupabaseAssessmentRepository implements IAssessmentRepository {
  constructor(private readonly db: SupabaseClient<Database>) {}

  async save(userId: string, result: RiskAssessmentResult): Promise<RiskAssessment> {
    const { data, error } = await this.db
      .from(TABLE)
      .insert(assessmentMapper.toInsert(userId, result))
      .select('*')
      .single()
    if (error) throw new Error(error.message)
    return assessmentMapper.toDomain(data)
  }

  async getLatestByUser(userId: string): Promise<RiskAssessment | null> {
    const { data, error } = await this.db
      .from(TABLE)
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()
    if (error) throw new Error(error.message)
    return data ? assessmentMapper.toDomain(data) : null
  }

  async getLatestForUsers(userIds: string[]): Promise<Record<string, RiskAssessment>> {
    if (userIds.length === 0) return {}
    const { data, error } = await this.db
      .from(TABLE)
      .select('*')
      .in('user_id', userIds)
      .order('created_at', { ascending: false })
    if (error) throw new Error(error.message)

    // Como vienen ordenadas desc, la primera de cada usuario es la más reciente.
    const latest: Record<string, RiskAssessment> = {}
    for (const row of data ?? []) {
      if (!latest[row.user_id]) latest[row.user_id] = assessmentMapper.toDomain(row)
    }
    return latest
  }

  async listByUser(userId: string): Promise<RiskAssessment[]> {
    const { data, error } = await this.db
      .from(TABLE)
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    if (error) throw new Error(error.message)
    return (data ?? []).map(assessmentMapper.toDomain)
  }
}
