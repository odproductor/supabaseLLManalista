import type { RiskAssessment, RiskAssessmentResult } from '@/domain/entities/risk-assessment'

/** Puerto del repositorio de evaluaciones de riesgo. */
export interface IAssessmentRepository {
  save(userId: string, result: RiskAssessmentResult): Promise<RiskAssessment>
  /** Última evaluación registrada para un usuario, si existe. */
  getLatestByUser(userId: string): Promise<RiskAssessment | null>
  /** Última evaluación de cada usuario indicado (mapa userId → evaluación). */
  getLatestForUsers(userIds: string[]): Promise<Record<string, RiskAssessment>>
  listByUser(userId: string): Promise<RiskAssessment[]>
}
