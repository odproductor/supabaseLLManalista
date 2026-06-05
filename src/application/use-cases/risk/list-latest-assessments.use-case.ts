import type { IAssessmentRepository } from '@/domain/repositories/assessment.repository'
import type { RiskAssessment } from '@/domain/entities/risk-assessment'

/** Devuelve el último veredicto cacheado de cada usuario indicado. */
export class ListLatestAssessmentsUseCase {
  constructor(private readonly assessments: IAssessmentRepository) {}

  execute(userIds: string[]): Promise<Record<string, RiskAssessment>> {
    return this.assessments.getLatestForUsers(userIds)
  }
}
