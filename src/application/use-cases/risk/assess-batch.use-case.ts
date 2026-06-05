import type { User } from '@/domain/entities/user'
import type { RiskAssessment } from '@/domain/entities/risk-assessment'
import type { AssessUserRiskUseCase } from './assess-user-risk.use-case'

export interface BatchAssessmentItem {
  user: User
  assessment: RiskAssessment | null
  error: string | null
}

/**
 * Evalúa en lote a varios usuarios. No aborta todo si uno falla:
 * acumula el error por ítem para reportarlo en la UI.
 */
export class AssessBatchUseCase {
  constructor(private readonly assessUserRisk: AssessUserRiskUseCase) {}

  async execute(
    users: User[],
    onProgress?: (done: number, total: number) => void,
  ): Promise<BatchAssessmentItem[]> {
    const results: BatchAssessmentItem[] = []
    let done = 0
    for (const user of users) {
      try {
        const assessment = await this.assessUserRisk.execute(user)
        results.push({ user, assessment, error: null })
      } catch (e) {
        results.push({ user, assessment: null, error: (e as Error).message })
      }
      done += 1
      onProgress?.(done, users.length)
    }
    return results
  }
}
