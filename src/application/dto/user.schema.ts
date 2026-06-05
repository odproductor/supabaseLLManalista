import { z } from 'zod'
import type {
  EducationLevel,
  EmploymentStatus,
  HousingStatus,
  MaritalStatus,
} from '@/domain/entities/user'

const employmentStatus = z.enum([
  'employed',
  'self_employed',
  'unemployed',
  'retired',
]) satisfies z.ZodType<EmploymentStatus>

const maritalStatus = z.enum([
  'single',
  'married',
  'free_union',
  'divorced',
  'widowed',
]) satisfies z.ZodType<MaritalStatus>

const educationLevel = z.enum([
  'primary',
  'secondary',
  'technical',
  'university',
  'postgraduate',
]) satisfies z.ZodType<EducationLevel>

const housingStatus = z.enum([
  'own',
  'mortgaged',
  'rented',
  'family',
]) satisfies z.ZodType<HousingStatus>

/**
 * Esquema de validación para crear/editar usuarios.
 * Vive en la capa de aplicación: define las reglas de entrada del sistema.
 */
export const userSchema = z.object({
  nationalId: z
    .string()
    .trim()
    .min(5, 'La cédula debe tener al menos 5 caracteres')
    .max(20, 'Cédula demasiado larga'),
  fullName: z.string().trim().min(3, 'Nombre demasiado corto'),
  email: z.string().trim().email('Email inválido'),
  phone: z.string().trim().min(6, 'Teléfono inválido'),
  age: z.coerce.number().int().min(18, 'Debe ser mayor de edad').max(100),
  maritalStatus,
  educationLevel,
  dependents: z.coerce.number().int().min(0).max(20),

  employmentStatus,
  employmentYears: z.coerce.number().min(0).max(60),
  housingStatus,

  monthlyIncome: z.coerce.number().min(0, 'No puede ser negativo'),
  otherIncome: z.coerce.number().min(0, 'No puede ser negativo'),
  monthlyExpenses: z.coerce.number().min(0, 'No puede ser negativo'),
  existingDebt: z.coerce.number().min(0, 'No puede ser negativo'),
  savings: z.coerce.number().min(0, 'No puede ser negativo'),

  creditScore: z.coerce.number().int().min(0).max(1000),
  activeCreditLines: z.coerce.number().int().min(0).max(50),
  latePaymentsLast12m: z.coerce.number().int().min(0).max(60),
  hasBankruptcy: z.boolean(),

  requestedAmount: z.coerce.number().min(1, 'Debe ser mayor a 0'),
  loanTermMonths: z.coerce.number().int().min(1).max(120),
})

export type UserFormValues = z.infer<typeof userSchema>

export const EMPLOYMENT_STATUS_LABELS: Record<EmploymentStatus, string> = {
  employed: 'Empleado',
  self_employed: 'Independiente',
  unemployed: 'Desempleado',
  retired: 'Jubilado',
}

export const MARITAL_STATUS_LABELS: Record<MaritalStatus, string> = {
  single: 'Soltero/a',
  married: 'Casado/a',
  free_union: 'Unión libre',
  divorced: 'Divorciado/a',
  widowed: 'Viudo/a',
}

export const EDUCATION_LEVEL_LABELS: Record<EducationLevel, string> = {
  primary: 'Primaria',
  secondary: 'Secundaria',
  technical: 'Técnico/Tecnólogo',
  university: 'Universitario',
  postgraduate: 'Posgrado',
}

export const HOUSING_STATUS_LABELS: Record<HousingStatus, string> = {
  own: 'Propia',
  mortgaged: 'Hipotecada',
  rented: 'Arrendada',
  family: 'Familiar',
}
