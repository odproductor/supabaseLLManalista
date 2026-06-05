import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { BrainCircuit, ShieldCheck, TrendingUp, FileSearch, Scale } from 'lucide-react'
import { cn } from '@/lib/utils'

const STEPS = [
  { icon: FileSearch, label: 'Revisando historial crediticio…' },
  { icon: TrendingUp, label: 'Calculando capacidad de pago…' },
  { icon: Scale, label: 'Evaluando nivel de endeudamiento…' },
  { icon: ShieldCheck, label: 'Generando veredicto de riesgo…' },
]

interface Props {
  open: boolean
  name?: string
}

/** Modal con animación mientras el LLM evalúa el riesgo. No se puede cerrar. */
export function AnalyzingModal({ open, name }: Props) {
  const [step, setStep] = useState(0)

  useEffect(() => {
    if (!open) {
      setStep(0)
      return
    }
    document.body.style.overflow = 'hidden'
    const id = setInterval(() => setStep((s) => (s + 1) % STEPS.length), 1600)
    return () => {
      clearInterval(id)
      document.body.style.overflow = ''
    }
  }, [open])

  if (!open) return null

  const Current = STEPS[step].icon

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm animate-fade-in" />

      <div className="relative z-10 w-full max-w-md animate-fade-in rounded-2xl border bg-card p-8 text-center shadow-2xl">
        {/* Icono con anillos pulsantes */}
        <div className="relative mx-auto mb-6 flex size-24 items-center justify-center">
          <span className="absolute inset-0 rounded-full bg-primary/30 animate-pulse-ring" />
          <span
            className="absolute inset-0 rounded-full bg-primary/20 animate-pulse-ring"
            style={{ animationDelay: '0.6s' }}
          />
          <span
            className="absolute inset-0 rounded-full bg-primary/10 animate-pulse-ring"
            style={{ animationDelay: '1.2s' }}
          />
          <div className="relative flex size-20 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg animate-float">
            <BrainCircuit className="size-9" />
          </div>
        </div>

        <h3 className="text-lg font-bold tracking-tight">Analizando riesgo crediticio</h3>
        {name && (
          <p className="mt-1 text-sm text-muted-foreground">
            Evaluando a <span className="font-medium text-foreground">{name}</span>
          </p>
        )}

        {/* Paso actual */}
        <div className="mt-6 flex items-center justify-center gap-2 text-sm font-medium text-primary">
          <Current key={step} className="size-4 animate-fade-in" />
          <span key={`l-${step}`} className="animate-fade-in">
            {STEPS[step].label}
          </span>
        </div>

        {/* Barra indeterminada */}
        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-indigo-500 to-violet-600 animate-indeterminate" />
        </div>

        {/* Puntos de progreso */}
        <div className="mt-4 flex justify-center gap-1.5">
          {STEPS.map((_, i) => (
            <span
              key={i}
              className={cn(
                'size-1.5 rounded-full transition-colors',
                i === step ? 'bg-primary' : 'bg-muted-foreground/30',
              )}
            />
          ))}
        </div>

        <p className="mt-5 text-xs text-muted-foreground">
          La IA está procesando los datos financieros. Esto puede tardar unos segundos.
        </p>
      </div>
    </div>,
    document.body,
  )
}
