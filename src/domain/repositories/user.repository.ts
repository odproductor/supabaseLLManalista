import type { NewUser, User, UserUpdate } from '@/domain/entities/user'

export interface ListUsersParams {
  /** Búsqueda por nombre o cédula. */
  search?: string
  limit?: number
  offset?: number
}

/**
 * Puerto (interfaz) del repositorio de usuarios.
 * La capa de aplicación depende de esta abstracción, no de Supabase (DIP).
 */
export interface IUserRepository {
  list(params?: ListUsersParams): Promise<User[]>
  getById(id: string): Promise<User | null>
  getByNationalId(nationalId: string): Promise<User | null>
  create(data: NewUser): Promise<User>
  update(id: string, data: UserUpdate): Promise<User>
  delete(id: string): Promise<void>
}
