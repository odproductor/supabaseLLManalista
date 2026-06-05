import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { container } from '@/container'
import type { User } from '@/domain/entities/user'

const { useCases } = container

export const ASSESSMENTS_KEY = ['assessments', 'latest']

/** Últimos veredictos cacheados para una lista de usuarios. */
export function useLatestAssessments(userIds: string[]) {
  return useQuery({
    queryKey: [...ASSESSMENTS_KEY, [...userIds].sort()],
    queryFn: () => useCases.listLatestAssessments.execute(userIds),
    enabled: userIds.length > 0,
  })
}

/** Evalúa el riesgo de un usuario ya cargado. */
export function useAssessUser() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (user: User) => useCases.assessUserRisk.execute(user),
    onSuccess: () => qc.invalidateQueries({ queryKey: ASSESSMENTS_KEY }),
  })
}

/** Evalúa por cédula o id (sección "analizar por cédula"). */
export function useAssessByIdentifier() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (identifier: string) => useCases.assessByIdentifier.execute(identifier),
    onSuccess: () => qc.invalidateQueries({ queryKey: ASSESSMENTS_KEY }),
  })
}

/** Evalúa en lote, con callback de progreso. */
export function useAssessBatch() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      users,
      onProgress,
    }: {
      users: User[]
      onProgress?: (done: number, total: number) => void
    }) => useCases.assessBatch.execute(users, onProgress),
    onSuccess: () => qc.invalidateQueries({ queryKey: ASSESSMENTS_KEY }),
  })
}
