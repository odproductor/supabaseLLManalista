import type { NewUser, User, UserUpdate } from '@/domain/entities/user'
import type { RiskAssessment, RiskAssessmentResult } from '@/domain/entities/risk-assessment'
import type { AssessmentRow, Database, UserRow } from './database.types'

/** Traduce entre las filas de la DB (snake_case) y las entidades de dominio (camelCase). */
export const userMapper = {
  toDomain(row: UserRow): User {
    return {
      id: row.id,
      nationalId: row.national_id,
      fullName: row.full_name,
      email: row.email,
      phone: row.phone,
      age: row.age,
      maritalStatus: row.marital_status,
      educationLevel: row.education_level,
      dependents: row.dependents,
      employmentStatus: row.employment_status,
      employmentYears: row.employment_years,
      housingStatus: row.housing_status,
      monthlyIncome: row.monthly_income,
      otherIncome: row.other_income,
      monthlyExpenses: row.monthly_expenses,
      existingDebt: row.existing_debt,
      savings: row.savings,
      creditScore: row.credit_score,
      activeCreditLines: row.active_credit_lines,
      latePaymentsLast12m: row.late_payments_last_12m,
      hasBankruptcy: row.has_bankruptcy,
      requestedAmount: row.requested_amount,
      loanTermMonths: row.loan_term_months,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }
  },

  toInsert(data: NewUser): Database['public']['Tables']['users']['Insert'] {
    return {
      national_id: data.nationalId,
      full_name: data.fullName,
      email: data.email,
      phone: data.phone,
      age: data.age,
      marital_status: data.maritalStatus,
      education_level: data.educationLevel,
      dependents: data.dependents,
      employment_status: data.employmentStatus,
      employment_years: data.employmentYears,
      housing_status: data.housingStatus,
      monthly_income: data.monthlyIncome,
      other_income: data.otherIncome,
      monthly_expenses: data.monthlyExpenses,
      existing_debt: data.existingDebt,
      savings: data.savings,
      credit_score: data.creditScore,
      active_credit_lines: data.activeCreditLines,
      late_payments_last_12m: data.latePaymentsLast12m,
      has_bankruptcy: data.hasBankruptcy,
      requested_amount: data.requestedAmount,
      loan_term_months: data.loanTermMonths,
    }
  },

  toUpdate(data: UserUpdate): Database['public']['Tables']['users']['Update'] {
    const out: Database['public']['Tables']['users']['Update'] = {}
    if (data.nationalId !== undefined) out.national_id = data.nationalId
    if (data.fullName !== undefined) out.full_name = data.fullName
    if (data.email !== undefined) out.email = data.email
    if (data.phone !== undefined) out.phone = data.phone
    if (data.age !== undefined) out.age = data.age
    if (data.maritalStatus !== undefined) out.marital_status = data.maritalStatus
    if (data.educationLevel !== undefined) out.education_level = data.educationLevel
    if (data.dependents !== undefined) out.dependents = data.dependents
    if (data.employmentStatus !== undefined) out.employment_status = data.employmentStatus
    if (data.employmentYears !== undefined) out.employment_years = data.employmentYears
    if (data.housingStatus !== undefined) out.housing_status = data.housingStatus
    if (data.monthlyIncome !== undefined) out.monthly_income = data.monthlyIncome
    if (data.otherIncome !== undefined) out.other_income = data.otherIncome
    if (data.monthlyExpenses !== undefined) out.monthly_expenses = data.monthlyExpenses
    if (data.existingDebt !== undefined) out.existing_debt = data.existingDebt
    if (data.savings !== undefined) out.savings = data.savings
    if (data.creditScore !== undefined) out.credit_score = data.creditScore
    if (data.activeCreditLines !== undefined) out.active_credit_lines = data.activeCreditLines
    if (data.latePaymentsLast12m !== undefined) out.late_payments_last_12m = data.latePaymentsLast12m
    if (data.hasBankruptcy !== undefined) out.has_bankruptcy = data.hasBankruptcy
    if (data.requestedAmount !== undefined) out.requested_amount = data.requestedAmount
    if (data.loanTermMonths !== undefined) out.loan_term_months = data.loanTermMonths
    return out
  },
}

export const assessmentMapper = {
  toDomain(row: AssessmentRow): RiskAssessment {
    return {
      id: row.id,
      userId: row.user_id,
      verdict: row.verdict,
      riskLevel: row.risk_level,
      score: row.score,
      reasoning: row.reasoning,
      keyFactors: row.key_factors ?? [],
      maxRecommendedAmount: row.max_recommended_amount,
      model: row.model,
      createdAt: row.created_at,
    }
  },

  toInsert(userId: string, result: RiskAssessmentResult): Database['public']['Tables']['risk_assessments']['Insert'] {
    return {
      user_id: userId,
      verdict: result.verdict,
      risk_level: result.riskLevel,
      score: result.score,
      reasoning: result.reasoning,
      key_factors: result.keyFactors,
      max_recommended_amount: result.maxRecommendedAmount,
      model: result.model,
    }
  },
}
