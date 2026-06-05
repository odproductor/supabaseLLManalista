import type { IUserRepository } from '@/domain/repositories/user.repository'
import type { NewUser, User } from '@/domain/entities/user'

export class CreateUserUseCase {
  constructor(private readonly users: IUserRepository) {}

  async execute(data: NewUser): Promise<User> {
    const existing = await this.users.getByNationalId(data.nationalId)
    if (existing) {
      throw new Error(`Ya existe un usuario con la cédula ${data.nationalId}`)
    }
    return this.users.create(data)
  }
}
