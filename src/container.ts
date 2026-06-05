import { supabase } from '@/infrastructure/supabase/client'
import { env } from '@/config/env'
import { SupabaseUserRepository } from '@/infrastructure/supabase/supabase-user.repository'
import { SupabaseAssessmentRepository } from '@/infrastructure/supabase/supabase-assessment.repository'
import { EdgeRiskService } from '@/infrastructure/risk/edge-risk.service'

import { ListUsersUseCase } from '@/application/use-cases/users/list-users.use-case'
import { CreateUserUseCase } from '@/application/use-cases/users/create-user.use-case'
import { UpdateUserUseCase } from '@/application/use-cases/users/update-user.use-case'
import { DeleteUserUseCase } from '@/application/use-cases/users/delete-user.use-case'
import { AssessUserRiskUseCase } from '@/application/use-cases/risk/assess-user-risk.use-case'
import { AssessByIdentifierUseCase } from '@/application/use-cases/risk/assess-by-identifier.use-case'
import { AssessBatchUseCase } from '@/application/use-cases/risk/assess-batch.use-case'
import { ListLatestAssessmentsUseCase } from '@/application/use-cases/risk/list-latest-assessments.use-case'

/**
 * Composition root: único lugar donde se instancian las implementaciones
 * concretas y se inyectan en los casos de uso. El resto de la app consume
 * solo casos de uso / interfaces (Dependency Inversion).
 */
function buildContainer() {
  const userRepository = new SupabaseUserRepository(supabase)
  const assessmentRepository = new SupabaseAssessmentRepository(supabase)
  const riskService = new EdgeRiskService(supabase, env.riskFunction)

  const assessUserRisk = new AssessUserRiskUseCase(riskService, assessmentRepository)

  return {
    repositories: { userRepository, assessmentRepository },
    useCases: {
      listUsers: new ListUsersUseCase(userRepository),
      createUser: new CreateUserUseCase(userRepository),
      updateUser: new UpdateUserUseCase(userRepository),
      deleteUser: new DeleteUserUseCase(userRepository),
      assessUserRisk,
      assessByIdentifier: new AssessByIdentifierUseCase(userRepository, assessUserRisk),
      assessBatch: new AssessBatchUseCase(assessUserRisk),
      listLatestAssessments: new ListLatestAssessmentsUseCase(assessmentRepository),
    },
  }
}

export const container = buildContainer()
export type Container = typeof container
