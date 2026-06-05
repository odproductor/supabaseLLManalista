import type { SupabaseClient } from '@supabase/supabase-js'
import type { IUserRepository, ListUsersParams } from '@/domain/repositories/user.repository'
import type { NewUser, User, UserUpdate } from '@/domain/entities/user'
import type { Database } from './database.types'
import { userMapper } from './mappers'

const TABLE = 'users'

/** Implementación del repositorio de usuarios sobre Supabase/Postgres. */
export class SupabaseUserRepository implements IUserRepository {
  constructor(private readonly db: SupabaseClient<Database>) {}

  async list(params: ListUsersParams = {}): Promise<User[]> {
    const { search, limit = 50, offset = 0 } = params
    let query = this.db
      .from(TABLE)
      .select('*')
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (search?.trim()) {
      const term = `%${search.trim()}%`
      query = query.or(`full_name.ilike.${term},national_id.ilike.${term}`)
    }

    const { data, error } = await query
    if (error) throw new Error(error.message)
    return (data ?? []).map(userMapper.toDomain)
  }

  async getById(id: string): Promise<User | null> {
    const { data, error } = await this.db.from(TABLE).select('*').eq('id', id).maybeSingle()
    if (error) throw new Error(error.message)
    return data ? userMapper.toDomain(data) : null
  }

  async getByNationalId(nationalId: string): Promise<User | null> {
    const { data, error } = await this.db
      .from(TABLE)
      .select('*')
      .eq('national_id', nationalId)
      .maybeSingle()
    if (error) throw new Error(error.message)
    return data ? userMapper.toDomain(data) : null
  }

  async create(data: NewUser): Promise<User> {
    const { data: row, error } = await this.db
      .from(TABLE)
      .insert(userMapper.toInsert(data))
      .select('*')
      .single()
    if (error) throw new Error(error.message)
    return userMapper.toDomain(row)
  }

  async update(id: string, data: UserUpdate): Promise<User> {
    const { data: row, error } = await this.db
      .from(TABLE)
      .update(userMapper.toUpdate(data))
      .eq('id', id)
      .select('*')
      .single()
    if (error) throw new Error(error.message)
    return userMapper.toDomain(row)
  }

  async delete(id: string): Promise<void> {
    const { error } = await this.db.from(TABLE).delete().eq('id', id)
    if (error) throw new Error(error.message)
  }
}
