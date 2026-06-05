import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { container } from '@/container'
import type { NewUser, UserUpdate } from '@/domain/entities/user'

const { useCases } = container
const KEY = ['users']

export function useUsers(search?: string) {
  return useQuery({
    queryKey: [...KEY, { search: search ?? '' }],
    queryFn: () => useCases.listUsers.execute({ search }),
  })
}

export function useCreateUser() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: NewUser) => useCases.createUser.execute(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  })
}

export function useUpdateUser() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UserUpdate }) =>
      useCases.updateUser.execute(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  })
}

export function useDeleteUser() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => useCases.deleteUser.execute(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  })
}
