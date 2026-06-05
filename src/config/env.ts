/**
 * Acceso tipado y centralizado a las variables de entorno del cliente.
 * Falla rápido si falta configuración esencial.
 */
function required(key: string, value: string | undefined): string {
  if (!value) {
    throw new Error(
      `Falta la variable de entorno ${key}. Revisa tu archivo .env (ver .env.example).`,
    )
  }
  return value
}

export const env = {
  supabaseUrl: required('VITE_SUPABASE_URL', import.meta.env.VITE_SUPABASE_URL),
  supabaseAnonKey: required('VITE_SUPABASE_ANON_KEY', import.meta.env.VITE_SUPABASE_ANON_KEY),
  /** Nombre de la Edge Function que evalúa el riesgo. */
  riskFunction: import.meta.env.VITE_RISK_FUNCTION ?? 'assess-risk',
} as const
