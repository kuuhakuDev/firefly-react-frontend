import { useRegisterSW } from 'virtual:pwa-register/react'
import { Button } from '@/components/ui/button'
import { RefreshCw } from 'lucide-react'

export function PWABadge() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegistered(r) {
      console.log('SW Registered: ' + r)
    },
    onRegisterError(error) {
      console.log('SW registration error', error)
    },
  })

  if (!needRefresh) return null

  return (
    <div className="fixed bottom-20 left-4 right-4 md:left-auto md:right-4 md:bottom-4 z-50 animate-in fade-in slide-in-from-bottom-4">
      <div className="bg-white border border-slate-200 shadow-2xl rounded-2xl p-4 flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 text-primary rounded-full">
            <RefreshCw size={20} className="animate-spin-slow" />
          </div>
          <div>
            <p className="font-bold text-sm">Nueva versión disponible</p>
            <p className="text-xs text-slate-500">Actualiza para ver los últimos cambios.</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button size="sm" className="flex-1" onClick={() => updateServiceWorker(true)}>
            Actualizar ahora
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setNeedRefresh(false)}>
            Después
          </Button>
        </div>
      </div>
    </div>
  )
}
