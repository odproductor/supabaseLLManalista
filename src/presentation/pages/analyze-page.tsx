import { useState } from 'react'
import { ScanLine, Layers, Search } from 'lucide-react'
import { toast } from 'sonner'
import type { RiskAssessment } from '@/domain/entities/risk-assessment'
import { useUsers } from '@/presentation/hooks/use-users'
import {
  useAssessByIdentifier,
  useAssessBatch,
  useLatestAssessments,
} from '@/presentation/hooks/use-risk'
import { Checkbox } from '@/presentation/components/ui/checkbox'
import type { BatchAssessmentItem } from '@/application/use-cases/risk/assess-batch.use-case'
import { PageHeader } from '@/presentation/components/layout/page-header'
import { RiskResultCard } from '@/presentation/components/risk/risk-result-card'
import { AnalyzingModal } from '@/presentation/components/risk/analyzing-modal'
import { VerdictBadge } from '@/presentation/components/risk/verdict-badge'
import { Button } from '@/presentation/components/ui/button'
import { Input } from '@/presentation/components/ui/input'
import { Spinner } from '@/presentation/components/ui/spinner'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/presentation/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/presentation/components/ui/table'

export function AnalyzePage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Analizar riesgo"
        description="Evalúa a un solicitante por su cédula o corre un análisis masivo."
      />
      <SingleAnalysis />
      <BatchAnalysis />
    </div>
  )
}

function SingleAnalysis() {
  const [identifier, setIdentifier] = useState('')
  const [result, setResult] = useState<RiskAssessment | null>(null)
  const assess = useAssessByIdentifier()

  const run = () => {
    if (!identifier.trim()) return
    assess.mutate(identifier, {
      onSuccess: setResult,
      onError: (e) => {
        setResult(null)
        toast.error(e.message)
      },
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <ScanLine className="size-4 text-primary" />
          Análisis individual
        </CardTitle>
        <CardDescription>Ingresa la cédula del usuario a analizar.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && run()}
              placeholder="Cédula del solicitante…"
              className="pl-9"
            />
          </div>
          <Button onClick={run} disabled={assess.isPending}>
            {assess.isPending ? <Spinner /> : <ScanLine />}
            Analizar
          </Button>
        </div>
        {result && <RiskResultCard assessment={result} />}
      </CardContent>
      <AnalyzingModal open={assess.isPending} name={identifier.trim() || undefined} />
    </Card>
  )
}

function BatchAnalysis() {
  const { data: users } = useUsers()
  const { data: assessments } = useLatestAssessments((users ?? []).map((u) => u.id))
  const batch = useAssessBatch()
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null)
  const [items, setItems] = useState<BatchAssessmentItem[]>([])
  const [skipAnalyzed, setSkipAnalyzed] = useState(true)

  const cached = assessments ?? {}
  const targets = skipAnalyzed ? (users ?? []).filter((u) => !cached[u.id]) : users ?? []

  const run = () => {
    if (targets.length === 0) {
      toast.error(
        skipAnalyzed ? 'Todos los usuarios ya fueron analizados.' : 'No hay usuarios para analizar.',
      )
      return
    }
    setItems([])
    setProgress({ done: 0, total: targets.length })
    batch.mutate(
      { users: targets, onProgress: (done, total) => setProgress({ done, total }) },
      {
        onSuccess: (res) => {
          setItems(res)
          const ok = res.filter((r) => r.assessment).length
          toast.success(`Análisis en lote completado: ${ok}/${res.length}`)
        },
        onError: (e) => toast.error(e.message),
      },
    )
  }

  return (
    <Card>
      <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
        <div>
          <CardTitle className="flex items-center gap-2 text-base">
            <Layers className="size-4 text-primary" />
            Análisis en lote
          </CardTitle>
          <CardDescription>
            {users?.length ?? 0} usuarios · {targets.length} por analizar
          </CardDescription>
        </div>
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            <Checkbox
              checked={skipAnalyzed}
              onChange={(e) => setSkipAnalyzed(e.target.checked)}
            />
            Omitir ya analizados
          </label>
          <Button onClick={run} disabled={batch.isPending}>
            {batch.isPending ? <Spinner /> : <Layers />}
            {skipAnalyzed ? 'Analizar pendientes' : 'Analizar todos'}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {batch.isPending && progress && (
          <p className="mb-4 text-sm text-muted-foreground">
            Procesando {progress.done} de {progress.total}…
          </p>
        )}

        {items.length > 0 && (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Solicitante</TableHead>
                <TableHead>Cédula</TableHead>
                <TableHead>Veredicto</TableHead>
                <TableHead>Score</TableHead>
                <TableHead>Detalle</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map(({ user, assessment, error }) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">{user.fullName}</TableCell>
                  <TableCell className="font-mono text-sm">{user.nationalId}</TableCell>
                  <TableCell>
                    {assessment ? (
                      <VerdictBadge verdict={assessment.verdict} />
                    ) : (
                      <span className="text-xs text-destructive">Error</span>
                    )}
                  </TableCell>
                  <TableCell className="tabular-nums">{assessment?.score ?? '—'}</TableCell>
                  <TableCell className="max-w-xs truncate text-sm text-muted-foreground">
                    {assessment?.reasoning ?? error}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  )
}
