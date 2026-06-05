import { Pencil, Trash2, ScanLine, RefreshCw, Eye } from 'lucide-react'
import type { User } from '@/domain/entities/user'
import { debtToIncomeRatio } from '@/domain/entities/user'
import type { RiskAssessment } from '@/domain/entities/risk-assessment'
import { EMPLOYMENT_STATUS_LABELS } from '@/application/dto/user.schema'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/presentation/components/ui/table'
import { Button } from '@/presentation/components/ui/button'
import { Badge } from '@/presentation/components/ui/badge'
import { VerdictBadge } from '@/presentation/components/risk/verdict-badge'
import { formatCurrency, formatDate, formatPercent } from '@/lib/utils'

interface Props {
  users: User[]
  assessments?: Record<string, RiskAssessment>
  onEdit: (user: User) => void
  onDelete: (user: User) => void
  onAnalyze: (user: User) => void
  onViewResult: (user: User, assessment: RiskAssessment) => void
  analyzingId?: string | null
}

export function UserTable({
  users,
  assessments = {},
  onEdit,
  onDelete,
  onAnalyze,
  onViewResult,
  analyzingId,
}: Props) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Solicitante</TableHead>
          <TableHead>Cédula</TableHead>
          <TableHead>Situación</TableHead>
          <TableHead>Ingreso</TableHead>
          <TableHead>Carga / ingreso</TableHead>
          <TableHead>Último veredicto</TableHead>
          <TableHead className="text-right">Acciones</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {users.map((user) => {
          const ratio = debtToIncomeRatio(user)
          const cached = assessments[user.id]
          return (
            <TableRow key={user.id}>
              <TableCell>
                <div className="font-medium">{user.fullName}</div>
                <div className="text-xs text-muted-foreground">{user.email}</div>
              </TableCell>
              <TableCell className="font-mono text-sm">{user.nationalId}</TableCell>
              <TableCell>
                <Badge variant="secondary">{EMPLOYMENT_STATUS_LABELS[user.employmentStatus]}</Badge>
              </TableCell>
              <TableCell>{formatCurrency(user.monthlyIncome)}</TableCell>
              <TableCell>
                <Badge variant={ratio > 0.6 ? 'destructive' : ratio > 0.4 ? 'warning' : 'success'}>
                  {formatPercent(ratio)}
                </Badge>
              </TableCell>
              <TableCell>
                {cached ? (
                  <button
                    type="button"
                    onClick={() => onViewResult(user, cached)}
                    className="flex flex-col items-start gap-0.5 text-left"
                    title="Ver detalle del veredicto"
                  >
                    <VerdictBadge verdict={cached.verdict} />
                    <span className="text-[11px] text-muted-foreground">
                      {formatDate(cached.createdAt)}
                    </span>
                  </button>
                ) : (
                  <span className="text-xs text-muted-foreground">Sin analizar</span>
                )}
              </TableCell>
              <TableCell>
                <div className="flex justify-end gap-1">
                  {cached ? (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onViewResult(user, cached)}
                      >
                        <Eye />
                        Ver
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => onAnalyze(user)}
                        disabled={analyzingId === user.id}
                        aria-label="Re-analizar"
                        title="Re-analizar"
                      >
                        <RefreshCw />
                      </Button>
                    </>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onAnalyze(user)}
                      disabled={analyzingId === user.id}
                    >
                      <ScanLine />
                      Analizar
                    </Button>
                  )}
                  <Button size="icon" variant="ghost" onClick={() => onEdit(user)} aria-label="Editar">
                    <Pencil />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => onDelete(user)}
                    aria-label="Eliminar"
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
