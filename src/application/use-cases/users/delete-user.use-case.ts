import type { IUserRepository } from '@/domain/repositories/user.repository'

export class DeleteUserUseCase {
  constructor(private readonly users: IUserRepository) {}

  execute(id: string): Promise<void> {
    return this.users.delete(id)
  }
}
