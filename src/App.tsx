import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppProviders } from '@/presentation/providers/app-providers'
import { AuthProvider, useAuth } from '@/presentation/providers/auth-provider'
import { AppLayout } from '@/presentation/components/layout/app-layout'
import { DashboardPage } from '@/presentation/pages/dashboard-page'
import { UsersPage } from '@/presentation/pages/users-page'
import { AnalyzePage } from '@/presentation/pages/analyze-page'
import { LoginPage } from '@/presentation/pages/login-page'
import { LoadingState } from '@/presentation/components/layout/states'

function AuthGate() {
  const { session, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <LoadingState label="Cargando…" />
      </div>
    )
  }

  if (!session) return <LoginPage />

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="usuarios" element={<UsersPage />} />
          <Route path="analizar" element={<AnalyzePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default function App() {
  return (
    <AppProviders>
      <AuthProvider>
        <AuthGate />
      </AuthProvider>
    </AppProviders>
  )
}
