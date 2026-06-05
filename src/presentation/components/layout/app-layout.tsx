import { NavLink, Outlet } from 'react-router-dom'
import { LayoutDashboard, Users, ScanLine, BrainCircuit, LogOut } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/presentation/providers/auth-provider'
import { Button } from '@/presentation/components/ui/button'

const NAV = [
  { to: '/', label: 'Panel', icon: LayoutDashboard, end: true },
  { to: '/usuarios', label: 'Usuarios', icon: Users },
  { to: '/analizar', label: 'Analizar riesgo', icon: ScanLine },
]

export function AppLayout() {
  const { session, signOut } = useAuth()
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-violet-500 to-purple-600 p-0 sm:p-4 lg:p-6">
      <div className="flex min-h-screen overflow-hidden bg-background shadow-2xl sm:min-h-[calc(100vh-2rem)] sm:rounded-3xl lg:min-h-[calc(100vh-3rem)]">
        <aside className="hidden w-64 shrink-0 flex-col border-r bg-card/60 p-5 md:flex">
          <Brand />
          <nav className="mt-8 space-y-1.5">
            {NAV.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all',
                    isActive
                      ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/30'
                      : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                  )
                }
              >
                <Icon className="size-[18px]" />
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-auto space-y-3">
            <div className="rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 p-4 text-primary-foreground">
              <BrainCircuit className="mb-2 size-6" />
              <p className="text-sm font-semibold">Veredictos con IA</p>
              <p className="mt-0.5 text-xs text-white/80">
                Análisis de riesgo crediticio asistido por LLM.
              </p>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-xl border px-3 py-2">
              <span className="truncate text-xs text-muted-foreground" title={session?.user.email ?? ''}>
                {session?.user.email}
              </span>
              <Button
                size="icon"
                variant="ghost"
                onClick={() => signOut()}
                aria-label="Cerrar sesión"
                className="shrink-0"
              >
                <LogOut className="size-4" />
              </Button>
            </div>
          </div>
        </aside>

        <div className="flex flex-1 flex-col overflow-hidden">
          <header className="flex h-14 items-center justify-between gap-2 border-b px-6 md:hidden">
            <Brand compact />
            <Button
              size="icon"
              variant="ghost"
              onClick={() => signOut()}
              aria-label="Cerrar sesión"
            >
              <LogOut className="size-4" />
            </Button>
          </header>
          <main className="flex-1 overflow-y-auto p-6 lg:p-8">
            <div className="mx-auto max-w-6xl">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md">
        <BrainCircuit className="size-5" />
      </div>
      <div>
        <p className="text-[15px] font-bold leading-tight tracking-tight">LLM Analista</p>
        {!compact && <p className="text-xs text-muted-foreground">Riesgo crediticio</p>}
      </div>
    </div>
  )
}
