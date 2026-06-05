import type { IUserRepository, ListUsersParams } from '@/domain/repositories/user.repository'
import type { User } from '@/domain/entities/user'

export class ListUsersUseCase {
  constructor(private readonly users: IUserRepository) {}

  execute(params?: ListUsersParams): Promise<User[]> {
    return this.users.list(params)
  }
}
