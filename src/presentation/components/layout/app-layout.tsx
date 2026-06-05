import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { LayoutDashboard, Users, ScanLine, BrainCircuit, LogOut, Menu, X } from 'lucide-react'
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
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()

  // Cierra el drawer al navegar.
  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-violet-500 to-purple-600 p-0 sm:p-4 lg:p-6">
      <div className="flex min-h-screen overflow-hidden bg-background shadow-2xl sm:min-h-[calc(100vh-2rem)] sm:rounded-3xl lg:min-h-[calc(100vh-3rem)]">
        {/* Sidebar (desktop) */}
        <aside className="hidden w-64 shrink-0 flex-col border-r bg-card/60 p-5 md:flex">
          <Brand />
          <NavLinks className="mt-8" />
          <SidebarFooter email={session?.user.email} onSignOut={signOut} />
        </aside>

        {/* Drawer (mobile) */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            <div
              className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in"
              onClick={() => setMobileOpen(false)}
            />
            <aside className="absolute left-0 top-0 flex h-full w-72 max-w-[80%] animate-fade-in flex-col border-r bg-card p-5 shadow-2xl">
              <div className="flex items-center justify-between">
                <Brand />
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Cerrar menú"
                >
                  <X className="size-4" />
                </Button>
              </div>
              <NavLinks className="mt-8" />
              <SidebarFooter email={session?.user.email} onSignOut={signOut} />
            </aside>
          </div>
        )}

        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Header (mobile) */}
          <header className="flex h-14 items-center justify-between gap-2 border-b px-4 md:hidden">
            <div className="flex items-center gap-1">
              <Button
                size="icon"
                variant="ghost"
                onClick={() => setMobileOpen(true)}
                aria-label="Abrir menú"
              >
                <Menu className="size-5" />
              </Button>
              <Brand compact />
            </div>
            <Button size="icon" variant="ghost" onClick={() => signOut()} aria-label="Cerrar sesión">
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

function NavLinks({ className }: { className?: string }) {
  return (
    <nav className={cn('space-y-1.5', className)}>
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
  )
}

function SidebarFooter({ email, onSignOut }: { email?: string; onSignOut: () => void }) {
  return (
    <div className="mt-auto space-y-3 pt-6">
      <div className="rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 p-4 text-primary-foreground">
        <BrainCircuit className="mb-2 size-6" />
        <p className="text-sm font-semibold">Veredictos con IA</p>
        <p className="mt-0.5 text-xs text-white/80">
          Análisis de riesgo crediticio asistido por LLM.
        </p>
      </div>

      <div className="flex items-center justify-between gap-2 rounded-xl border px-3 py-2">
        <span className="truncate text-xs text-muted-foreground" title={email ?? ''}>
          {email}
        </span>
        <Button
          size="icon"
          variant="ghost"
          onClick={onSignOut}
          aria-label="Cerrar sesión"
          className="shrink-0"
        >
          <LogOut className="size-4" />
        </Button>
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
