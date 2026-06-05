import type { IRiskAssessmentService } from '@/domain/services/risk-assessment.service'
import type { IAssessmentRepository } from '@/domain/repositories/assessment.repository'
import type { User } from '@/domain/entities/user'
import type { RiskAssessment } from '@/domain/entities/risk-assessment'

/**
 * Evalúa el riesgo de un usuario con el LLM y persiste el veredicto.
 * Orquesta servicio de evaluación + repositorio (SRP: solo coordina).
 */
export class AssessUserRiskUseCase {
  constructor(
    private readonly riskService: IRiskAssessmentService,
    private readonly assessments: IAssessmentRepository,
  ) {}

  async execute(user: User): Promise<RiskAssessment> {
    const result = await this.riskService.assess(user)
    return this.assessments.save(user.id, result)
  }
}
