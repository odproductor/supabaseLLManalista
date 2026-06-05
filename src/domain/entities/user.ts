/** Situación laboral del solicitante. */
export type EmploymentStatus =
  | 'employed'
  | 'self_employed'
  | 'unemployed'
  | 'retired'

/** Estado civil. */
export type MaritalStatus =
  | 'single'
  | 'married'
  | 'free_union'
  | 'divorced'
  | 'widowed'

/** Máximo nivel educativo alcanzado. */
export type EducationLevel =
  | 'primary'
  | 'secondary'
  | 'technical'
  | 'university'
  | 'postgraduate'

/** Situación de vivienda. */
export type HousingStatus = 'own' | 'mortgaged' | 'rented' | 'family'

/**
 * Entidad de dominio que representa a un solicitante de crédito.
 * No depende de ninguna tecnología (DB, UI, framework).
 */
export interface User {
  readonly id: string
  /** Cédula / documento nacional de identidad. Identificador de negocio. */
  nationalId: string
  fullName: string
  email: string
  phone: string
  age: number
  maritalStatus: MaritalStatus
  educationLevel: EducationLevel
  /** Personas a cargo. */
  dependents: number

  employmentStatus: EmploymentStatus
  /** Antigüedad laboral en años. */
  employmentYears: number
  housingStatus: HousingStatus

  /** Ingreso mensual neto principal. */
  monthlyIncome: number
  /** Otros ingresos mensuales (rentas, negocios, etc.). */
  otherIncome: number
  /** Gastos mensuales fijos. */
  monthlyExpenses: number
  /** Deuda total vigente. */
  existingDebt: number
  /** Ahorros / activos líquidos disponibles. */
  savings: number

  /** Puntaje crediticio del buró (0–1000). */
  creditScore: number
  /** Líneas de crédito / préstamos activos. */
  activeCreditLines: number
  /** Pagos atrasados en los últimos 12 meses. */
  latePaymentsLast12m: number
  hasBankruptcy: boolean

  /** Monto del préstamo solicitado. */
  requestedAmount: number
  /** Plazo solicitado en meses. */
  loanTermMonths: number

  readonly createdAt: string
  readonly updatedAt: string
}

/** Datos necesarios para crear un usuario (sin campos generados). */
export type NewUser = Omit<User, 'id' | 'createdAt' | 'updatedAt'>

/** Datos para actualizar un usuario. */
export type UserUpdate = Partial<NewUser>

/** Ingreso mensual total (principal + otros ingresos). */
export function totalIncome(user: Pick<User, 'monthlyIncome' | 'otherIncome'>): number {
  return user.monthlyIncome + user.otherIncome
}

/**
 * Relación (gastos + deuda) / ingreso total: indicador clave de capacidad de pago.
 * Cálculo de dominio puro, reutilizable por casos de uso y por el LLM.
 */
export function debtToIncomeRatio(
  user: Pick<User, 'monthlyIncome' | 'otherIncome' | 'monthlyExpenses' | 'existingDebt'>,
): number {
  const income = totalIncome(user)
  if (income <= 0) return 1
  return (user.monthlyExpenses + user.existingDebt) / income
}

/** Capacidad de pago mensual estimada (ingreso libre tras gastos). */
export function disposableIncome(
  user: Pick<User, 'monthlyIncome' | 'otherIncome' | 'monthlyExpenses'>,
): number {
  return totalIncome(user) - user.monthlyExpenses
}
