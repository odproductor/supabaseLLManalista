import { createClient } from '@supabase/supabase-js'
import { env } from '@/config/env'
import type { Database } from './database.types'

/** Cliente único de Supabase (DB + invocación de Edge Functions). */
export const supabase = createClient<Database>(env.supabaseUrl, env.supabaseAnonKey)
