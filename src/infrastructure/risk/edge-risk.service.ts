import type { SupabaseClient } from '@supabase/supabase-js'
import { z } from 'zod'
import type { IRiskAssessmentService } from '@/domain/services/risk-assessment.service'
import type { User } from '@/domain/entities/user'
import type { RiskAssessmentResult } from '@/domain/entities/risk-assessment'
import type { Database } from '@/infrastructure/supabase/database.types'

const resultSchema = z.object({
  verdict: z.enum(['approve', 'review', 'reject']),
  riskLevel: z.enum(['low', 'medium', 'high']),
  score: z.number().min(0).max(100),
  reasoning: z.string(),
  keyFactors: z.array(z.string()),
  maxRecommendedAmount: z.number().min(0),
  model: z.string(),
})

/**
 * Servicio de riesgo que delega el análisis al LLM a través de una Edge Function
 * de Supabase. La API key del proveedor vive en el servidor, nunca en el cliente.
 */
export class EdgeRiskService implements IRiskAssessmentService {
  constructor(
    private readonly db: SupabaseClient<Database>,
    private readonly functionName: string,
  ) {}

  async assess(user: User): Promise<RiskAssessmentResult> {
    const { data, error } = await this.db.functions.invoke(this.functionName, {
      body: { user },
    })
    if (error) {
      // Intenta extraer el mensaje real devuelto por la Edge Function.
      let detail = error.message
      const context = (error as { context?: Response }).context
      if (context && typeof context.json === 'function') {
        try {
          const body = await context.json()
          if (body?.error) detail = body.error
        } catch {
          /* respuesta sin cuerpo JSON */
        }
      }
      throw new Error(`Error al evaluar el riesgo: ${detail}`)
    }

    const parsed = resultSchema.safeParse(data)
    if (!parsed.success) {
      throw new Error('La evaluación devolvió un formato inesperado.')
    }
    return parsed.data
  }
}
