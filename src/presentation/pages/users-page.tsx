import { useState } from 'react'
import { Plus, Search, Users as UsersIcon } from 'lucide-react'
import { toast } from 'sonner'
import type { User } from '@/domain/entities/user'
import type { RiskAssessment } from '@/domain/entities/risk-assessment'
import type { UserFormValues } from '@/application/dto/user.schema'
import { useCreateUser, useDeleteUser, useUpdateUser, useUsers } from '@/presentation/hooks/use-users'
import { useAssessUser, useLatestAssessments } from '@/presentation/hooks/use-risk'
import { PageHeader } from '@/presentation/components/layout/page-header'
import { EmptyState, ErrorState, LoadingState } from '@/presentation/components/layout/states'
import { UserTable } from '@/presentation/components/users/user-table'
import { UserForm } from '@/presentation/components/users/user-form'
import { RiskResultCard } from '@/presentation/components/risk/risk-result-card'
import { AnalyzingModal } from '@/presentation/components/risk/analyzing-modal'
import { Button } from '@/presentation/components/ui/button'
import { Input } from '@/presentation/components/ui/input'
import { Card, CardContent } from '@/presentation/components/ui/card'
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/presentation/components/ui/dialog'

export function UsersPage() {
  const [search, setSearch] = useState('')
  const { data: users, isLoading, error } = useUsers(search)
  const { data: assessments } = useLatestAssessments((users ?? []).map((u) => u.id))

  const createUser = useCreateUser()
  const updateUser = useUpdateUser()
  const deleteUser = useDeleteUser()
  const assess = useAssessUser()

  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState<User | null>(null)
  const [deleting, setDeleting] = useState<User | null>(null)
  const [result, setResult] = useState<{ user: User; assessment: RiskAssessment } | null>(null)

  const handleCreate = (values: UserFormValues) => {
    createUser.mutate(values, {
      onSuccess: () => {
        toast.success('Usuario creado')
        setCreating(false)
      },
      onError: (e) => toast.error(e.message),
    })
  }

  const handleUpdate = (values: UserFormValues) => {
    if (!editing) return
    updateUser.mutate(
      { id: editing.id, data: values },
      {
        onSuccess: () => {
          toast.success('Usuario actualizado')
          setEditing(null)
        },
        onError: (e) => toast.error(e.message),
      },
    )
  }

  const handleDelete = () => {
    if (!deleting) return
    deleteUser.mutate(deleting.id, {
      onSuccess: () => {
        toast.success('Usuario eliminado')
        setDeleting(null)
      },
      onError: (e) => toast.error(e.message),
    })
  }

  const handleAnalyze = (user: User) => {
    assess.mutate(user, {
      onSuccess: (assessment) => setResult({ user, assessment }),
      onError: (e) => toast.error(e.message),
    })
  }

  return (
    <div>
      <PageHeader
        title="Usuarios"
        description="Gestiona los solicitantes y sus datos financieros."
        action={
          <Button onClick={() => setCreating(true)}>
            <Plus />
            Nuevo usuario
          </Button>
        }
      />

      <Card>
        <CardContent className="p-4">
          <div className="relative mb-4">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nombre o cédula…"
              className="pl-9"
            />
          </div>

          {isLoading ? (
            <LoadingState />
          ) : error ? (
            <ErrorState message={(error as Error).message} />
          ) : !users || users.length === 0 ? (
            <EmptyState
              icon={<UsersIcon className="size-8" />}
              title="Sin usuarios"
              description="Crea el primer solicitante para empezar a evaluar."
            />
          ) : (
            <UserTable
              users={users}
              assessments={assessments}
              onEdit={setEditing}
              onDelete={setDeleting}
              onAnalyze={handleAnalyze}
              onViewResult={(user, assessment) => setResult({ user, assessment })}
              analyzingId={assess.isPending ? assess.variables?.id : null}
            />
          )}
        </CardContent>
      </Card>

      {/* Crear */}
      <Dialog open={creating} onOpenChange={setCreating}>
        <DialogHeader>
          <DialogTitle>Nuevo usuario</DialogTitle>
          <DialogDescription>Registra los datos del solicitante.</DialogDescription>
        </DialogHeader>
        <div className="max-h-[70vh] overflow-y-auto pr-1">
          <UserForm onSubmit={handleCreate} submitting={createUser.isPending} submitLabel="Crear" />
        </div>
      </Dialog>

      {/* Editar */}
      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogHeader>
          <DialogTitle>Editar usuario</DialogTitle>
          <DialogDescription>{editing?.fullName}</DialogDescription>
        </DialogHeader>
        <div className="max-h-[70vh] overflow-y-auto pr-1">
          {editing && (
            <UserForm
              defaultValues={editing}
              onSubmit={handleUpdate}
              submitting={updateUser.isPending}
              submitLabel="Guardar cambios"
            />
          )}
        </div>
      </Dialog>

      {/* Eliminar */}
      <Dialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <DialogHeader>
          <DialogTitle>Eliminar usuario</DialogTitle>
          <DialogDescription>
            ¿Seguro que deseas eliminar a {deleting?.fullName}? Esta acción no se puede deshacer.
          </DialogDescription>
        </DialogHeader>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setDeleting(null)}>
            Cancelar
          </Button>
          <Button variant="destructive" onClick={handleDelete} disabled={deleteUser.isPending}>
            Eliminar
          </Button>
        </div>
      </Dialog>

      {/* Análisis en curso */}
      <AnalyzingModal open={assess.isPending} name={assess.variables?.fullName} />

      {/* Resultado de análisis */}
      <Dialog open={!!result} onOpenChange={(o) => !o && setResult(null)}>
        {result && <RiskResultCard assessment={result.assessment} user={result.user} />}
      </Dialog>
    </div>
  )
}
