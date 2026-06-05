import { Link } from 'react-router-dom'
import { Users, Wallet, Gauge, ScanLine, ArrowRight, CheckCircle2, Clock } from 'lucide-react'
import type { ReactNode } from 'react'
import { useUsers } from '@/presentation/hooks/use-users'
import { useLatestAssessments } from '@/presentation/hooks/use-risk'
import { debtToIncomeRatio } from '@/domain/entities/user'
import type { Verdict } from '@/domain/entities/risk-assessment'
import { PageHeader } from '@/presentation/components/layout/page-header'
import { LoadingState } from '@/presentation/components/layout/states'
import { Card, CardContent, CardHeader, CardTitle } from '@/presentation/components/ui/card'
import { VerdictBadge } from '@/presentation/components/risk/verdict-badge'
import { buttonVariants } from '@/presentation/components/ui/button'
import { formatCurrency, formatPercent } from '@/lib/utils'

export function DashboardPage() {
  const { data: users, isLoading } = useUsers()
  const { data: assessments } = useLatestAssessments((users ?? []).map((u) => u.id))

  const total = users?.length ?? 0
  const avgRequested = total ? users!.reduce((s, u) => s + u.requestedAmount, 0) / total : 0
  const avgDti = total ? users!.reduce((s, u) => s + debtToIncomeRatio(u), 0) / total : 0
  const exposure = users?.reduce((s, u) => s + u.requestedAmount, 0) ?? 0

  const cached = assessments ?? {}
  const analyzed = Object.keys(cached).length
  const pending = Math.max(0, total - analyzed)
  const verdicts = { approve: 0, review: 0, reject: 0 } as Record<Verdict, number>
  for (const a of Object.values(cached)) verdicts[a.verdict] += 1

  return (
    <div>
      <PageHeader
        title="Panel"
        description="Resumen de la cartera de solicitantes."
        action={
          <Link to="/analizar" className={buttonVariants()}>
            <ScanLine />
            Analizar riesgo
          </Link>
        }
      />

      {isLoading ? (
        <LoadingState />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat icon={<Users className="size-5" />} label="Solicitantes" value={String(total)} />
            <Stat
              icon={<CheckCircle2 className="size-5" />}
              label="Analizados"
              value={String(analyzed)}
            />
            <Stat icon={<Clock className="size-5" />} label="Pendientes" value={String(pending)} />
            <Stat
              icon={<Gauge className="size-5" />}
              label="Carga/ingreso prom."
              value={formatPercent(avgDti)}
            />
            <Stat
              icon={<Wallet className="size-5" />}
              label="Monto solicitado prom."
              value={formatCurrency(avgRequested)}
            />
            <Stat
              icon={<Wallet className="size-5" />}
              label="Exposición total"
              value={formatCurrency(exposure)}
            />
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Distribución de veredictos</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {analyzed === 0 ? (
                  <p className="py-4 text-center text-sm text-muted-foreground">
                    Aún no hay análisis registrados.
                  </p>
                ) : (
                  (['approve', 'review', 'reject'] as Verdict[]).map((v) => {
                    const count = verdicts[v]
                    const pct = analyzed ? count / analyzed : 0
                    return (
                      <div key={v} className="flex items-center gap-3">
                        <div className="w-32 shrink-0">
                          <VerdictBadge verdict={v} />
                        </div>
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-primary transition-all"
                            style={{ width: `${pct * 100}%` }}
                          />
                        </div>
                        <span className="w-10 text-right text-sm font-medium tabular-nums">{count}</span>
                      </div>
                    )
                  })
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-base">Solicitantes recientes</CardTitle>
                <Link to="/usuarios" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
                  Ver todos <ArrowRight className="size-4" />
                </Link>
              </CardHeader>
              <CardContent className="space-y-2">
                {(users ?? []).slice(0, 5).map((u) => (
                  <div
                    key={u.id}
                    className="flex items-center justify-between rounded-lg border p-3 text-sm"
                  >
                    <div>
                      <p className="font-medium">{u.fullName}</p>
                      <p className="text-xs text-muted-foreground">Cédula {u.nationalId}</p>
                    </div>
                    {cached[u.id] ? (
                      <VerdictBadge verdict={cached[u.id].verdict} />
                    ) : (
                      <span className="text-xs text-muted-foreground">Sin analizar</span>
                    )}
                  </div>
                ))}
                {total === 0 && (
                  <p className="py-6 text-center text-sm text-muted-foreground">
                    Aún no hay solicitantes.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  )
}

function Stat({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-5">
        <div className="flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
          {icon}
        </div>
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="text-xl font-bold tracking-tight">{value}</p>
        </div>
      </CardContent>
    </Card>
  )
}
