import { CheckCircle2, AlertTriangle, XCircle } from 'lucide-react'
import { Badge } from '@/presentation/components/ui/badge'
import {
  RISK_LEVEL_LABELS,
  VERDICT_LABELS,
  type RiskLevel,
  type Verdict,
} from '@/domain/entities/risk-assessment'

const VERDICT_STYLE: Record<Verdict, { variant: 'success' | 'warning' | 'destructive'; Icon: typeof CheckCircle2 }> = {
  approve: { variant: 'success', Icon: CheckCircle2 },
  review: { variant: 'warning', Icon: AlertTriangle },
  reject: { variant: 'destructive', Icon: XCircle },
}

const RISK_VARIANT: Record<RiskLevel, 'success' | 'warning' | 'destructive'> = {
  low: 'success',
  medium: 'warning',
  high: 'destructive',
}

export function VerdictBadge({ verdict }: { verdict: Verdict }) {
  const { variant, Icon } = VERDICT_STYLE[verdict]
  return (
    <Badge variant={variant}>
      <Icon className="size-3.5" />
      {VERDICT_LABELS[verdict]}
    </Badge>
  )
}

export function RiskLevelBadge({ level }: { level: RiskLevel }) {
  return <Badge variant={RISK_VARIANT[level]}>{RISK_LEVEL_LABELS[level]}</Badge>
}
