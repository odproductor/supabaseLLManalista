import type { User } from '@/domain/entities/user'
import type { RiskAssessmentResult } from '@/domain/entities/risk-assessment'

/**
 * Puerto del motor de evaluación de riesgo (impulsado por LLM).
 * Permite intercambiar el proveedor (Gemini, mock, etc.) sin tocar los casos de uso.
 */
export interface IRiskAssessmentService {
  assess(user: User): Promise<RiskAssessmentResult>
}
