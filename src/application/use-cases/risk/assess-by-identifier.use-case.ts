import type { IUserRepository } from '@/domain/repositories/user.repository'
import type { RiskAssessment } from '@/domain/entities/risk-assessment'
import type { AssessUserRiskUseCase } from './assess-user-risk.use-case'

/**
 * Resuelve un usuario por id o por cédula y evalúa su riesgo.
 * Útil para la sección "analizar por cédula".
 */
export class AssessByIdentifierUseCase {
  constructor(
    private readonly users: IUserRepository,
    private readonly assessUserRisk: AssessUserRiskUseCase,
  ) {}

  async execute(identifier: string): Promise<RiskAssessment> {
    const value = identifier.trim()
    const user =
      (await this.users.getByNationalId(value)) ??
      (await this.users.getById(value).catch(() => null))

    if (!user) {
      throw new Error(`No se encontró un usuario con cédula o id "${value}"`)
    }
    return this.assessUserRisk.execute(user)
  }
}
