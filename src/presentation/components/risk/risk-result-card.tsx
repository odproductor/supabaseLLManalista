import { Sparkles } from 'lucide-react'
import type { RiskAssessment } from '@/domain/entities/risk-assessment'
import type { User } from '@/domain/entities/user'
import { Card, CardContent, CardHeader, CardTitle } from '@/presentation/components/ui/card'
import { RiskLevelBadge, VerdictBadge } from './verdict-badge'
import { ScoreGauge } from './score-gauge'
import { formatCurrency } from '@/lib/utils'

interface Props {
  assessment: RiskAssessment
  user?: Pick<User, 'fullName' | 'nationalId'>
}

export function RiskResultCard({ assessment, user }: Props) {
  return (
    <Card className="animate-fade-in overflow-hidden">
      <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0 bg-gradient-to-br from-primary/5 to-transparent">
        <div>
          <CardTitle className="flex items-center gap-2 text-base">
            <Sparkles className="size-4 text-primary" />
            Veredicto de la evaluación
          </CardTitle>
          {user && (
            <p className="mt-1 text-sm text-muted-foreground">
              {user.fullName} · Cédula {user.nationalId}
            </p>
          )}
        </div>
        <div className="flex flex-col items-end gap-2">
          <VerdictBadge verdict={assessment.verdict} />
          <RiskLevelBadge level={assessment.riskLevel} />
        </div>
      </CardHeader>

      <CardContent className="grid gap-6 pt-6 sm:grid-cols-[auto_1fr]">
        <ScoreGauge score={assessment.score} />

        <div className="space-y-4">
          <div>
            <h4 className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Análisis
            </h4>
            <p className="text-sm leading-relaxed">{assessment.reasoning}</p>
          </div>

          {assessment.keyFactors.length > 0 && (
            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Factores clave
              </h4>
              <ul className="space-y-1">
                {assessment.keyFactors.map((factor, i) => (
                  <li key={i} className="flex gap-2 text-sm">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                    {factor}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-wrap gap-x-8 gap-y-2 border-t pt-4 text-sm">
            <div>
              <span className="text-muted-foreground">Monto recomendado: </span>
              <span className="font-semibold">{formatCurrency(assessment.maxRecommendedAmount)}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Modelo: </span>
              <span className="font-mono text-xs">{assessment.model}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
