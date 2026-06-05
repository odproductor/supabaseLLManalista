import type { ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type { z } from 'zod'
import {
  userSchema,
  EMPLOYMENT_STATUS_LABELS,
  MARITAL_STATUS_LABELS,
  EDUCATION_LEVEL_LABELS,
  HOUSING_STATUS_LABELS,
  type UserFormValues,
} from '@/application/dto/user.schema'

// `z.coerce` hace que el tipo de entrada (formulario) difiera del de salida (validado).
type FormInput = z.input<typeof userSchema>
import { Button } from '@/presentation/components/ui/button'
import { Input } from '@/presentation/components/ui/input'
import { Label } from '@/presentation/components/ui/label'
import { Select } from '@/presentation/components/ui/select'
import { Checkbox } from '@/presentation/components/ui/checkbox'
import { Spinner } from '@/presentation/components/ui/spinner'

interface Props {
  defaultValues?: Partial<FormInput>
  onSubmit: (values: UserFormValues) => void
  submitting?: boolean
  submitLabel?: string
}

const EMPTY: FormInput = {
  nationalId: '',
  fullName: '',
  email: '',
  phone: '',
  age: 18,
  maritalStatus: 'single',
  educationLevel: 'secondary',
  dependents: 0,
  employmentStatus: 'employed',
  employmentYears: 0,
  housingStatus: 'rented',
  monthlyIncome: 0,
  otherIncome: 0,
  monthlyExpenses: 0,
  existingDebt: 0,
  savings: 0,
  creditScore: 600,
  activeCreditLines: 0,
  latePaymentsLast12m: 0,
  hasBankruptcy: false,
  requestedAmount: 0,
  loanTermMonths: 12,
}

export function UserForm({ defaultValues, onSubmit, submitting, submitLabel = 'Guardar' }: Props) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormInput, unknown, UserFormValues>({
    resolver: zodResolver(userSchema),
    defaultValues: { ...EMPTY, ...defaultValues },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <Section title="Datos personales">
        <Field label="Cédula" error={errors.nationalId?.message}>
          <Input {...register('nationalId')} placeholder="1024558899" />
        </Field>
        <Field label="Nombre completo" error={errors.fullName?.message}>
          <Input {...register('fullName')} placeholder="Ana Gómez" />
        </Field>
        <Field label="Email" error={errors.email?.message}>
          <Input type="email" {...register('email')} placeholder="ana@correo.com" />
        </Field>
        <Field label="Teléfono" error={errors.phone?.message}>
          <Input {...register('phone')} placeholder="+57 300 000 0000" />
        </Field>
        <Field label="Edad" error={errors.age?.message}>
          <Input type="number" {...register('age')} />
        </Field>
        <Field label="Estado civil" error={errors.maritalStatus?.message}>
          <Select {...register('maritalStatus')}>
            {Object.entries(MARITAL_STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Nivel educativo" error={errors.educationLevel?.message}>
          <Select {...register('educationLevel')}>
            {Object.entries(EDUCATION_LEVEL_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Personas a cargo" error={errors.dependents?.message}>
          <Input type="number" {...register('dependents')} />
        </Field>
      </Section>

      <Section title="Situación laboral y vivienda">
        <Field label="Situación laboral" error={errors.employmentStatus?.message}>
          <Select {...register('employmentStatus')}>
            {Object.entries(EMPLOYMENT_STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Antigüedad (años)" error={errors.employmentYears?.message}>
          <Input type="number" step="0.5" {...register('employmentYears')} />
        </Field>
        <Field label="Vivienda" error={errors.housingStatus?.message}>
          <Select {...register('housingStatus')}>
            {Object.entries(HOUSING_STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </Field>
      </Section>

      <Section title="Finanzas">
        <Field label="Ingreso mensual" error={errors.monthlyIncome?.message}>
          <Input type="number" {...register('monthlyIncome')} />
        </Field>
        <Field label="Otros ingresos" error={errors.otherIncome?.message}>
          <Input type="number" {...register('otherIncome')} />
        </Field>
        <Field label="Gastos mensuales" error={errors.monthlyExpenses?.message}>
          <Input type="number" {...register('monthlyExpenses')} />
        </Field>
        <Field label="Deuda vigente" error={errors.existingDebt?.message}>
          <Input type="number" {...register('existingDebt')} />
        </Field>
        <Field label="Ahorros / activos" error={errors.savings?.message}>
          <Input type="number" {...register('savings')} />
        </Field>
        <Field label="Score crediticio (0–1000)" error={errors.creditScore?.message}>
          <Input type="number" {...register('creditScore')} />
        </Field>
        <Field label="Créditos activos" error={errors.activeCreditLines?.message}>
          <Input type="number" {...register('activeCreditLines')} />
        </Field>
        <Field label="Atrasos últimos 12m" error={errors.latePaymentsLast12m?.message}>
          <Input type="number" {...register('latePaymentsLast12m')} />
        </Field>
        <label className="flex items-center gap-2 pt-6 text-sm">
          <Checkbox {...register('hasBankruptcy')} />
          Tiene historial de bancarrota
        </label>
      </Section>

      <Section title="Solicitud de préstamo">
        <Field label="Monto solicitado" error={errors.requestedAmount?.message}>
          <Input type="number" {...register('requestedAmount')} />
        </Field>
        <Field label="Plazo (meses)" error={errors.loanTermMonths?.message}>
          <Input type="number" {...register('loanTermMonths')} />
        </Field>
      </Section>

      <div className="flex justify-end">
        <Button type="submit" disabled={submitting}>
          {submitting && <Spinner />}
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="space-y-3">
      <legend className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {title}
      </legend>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </fieldset>
  )
}

function Field({
  label,
  error,
  children,
}: {
  label: string
  error?: string
  children: ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}
