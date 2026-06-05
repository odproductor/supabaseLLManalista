import type { IUserRepository } from '@/domain/repositories/user.repository'
import type { User, UserUpdate } from '@/domain/entities/user'

export class UpdateUserUseCase {
  constructor(private readonly users: IUserRepository) {}

  execute(id: string, data: UserUpdate): Promise<User> {
    return this.users.update(id, data)
  }
}
