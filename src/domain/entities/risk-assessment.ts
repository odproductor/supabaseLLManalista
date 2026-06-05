/** Veredicto final sobre la solicitud de préstamo. */
export type Verdict = 'approve' | 'review' | 'reject'

/** Nivel de riesgo del solicitante. */
export type RiskLevel = 'low' | 'medium' | 'high'

/**
 * Resultado del análisis de riesgo producido por el servicio de evaluación.
 * Es el contrato que el LLM debe devolver y que la app persiste/renderiza.
 */
export interface RiskAssessmentResult {
  verdict: Verdict
  riskLevel: RiskLevel
  /** Puntaje 0–100 (mayor = mejor perfil de pago). */
  score: number
  /** Resumen del razonamiento en lenguaje natural. */
  reasoning: string
  /** Factores determinantes que sustentan el veredicto. */
  keyFactors: string[]
  /** Monto máximo recomendado a prestar según el perfil. */
  maxRecommendedAmount: number
  /** Identificador del modelo que generó el veredicto. */
  model: string
}

/** Evaluación de riesgo persistida y asociada a un usuario. */
export interface RiskAssessment extends RiskAssessmentResult {
  readonly id: string
  readonly userId: string
  readonly createdAt: string
}

export const VERDICT_LABELS: Record<Verdict, string> = {
  approve: 'Aprobar',
  review: 'Revisión manual',
  reject: 'Rechazar',
}

export const RISK_LEVEL_LABELS: Record<RiskLevel, string> = {
  low: 'Riesgo bajo',
  medium: 'Riesgo medio',
  high: 'Riesgo alto',
}
