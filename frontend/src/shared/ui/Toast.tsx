import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { CheckCircle2, XCircle, AlertTriangle, Info, X } from 'lucide-react';
import { ToastContext } from './useToast';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
}

const CONFIG = {
  success: { icon: CheckCircle2, classes: 'border-gray-200 bg-white text-gray-900', iconClass: 'text-verde-700' },
  error: { icon: XCircle, classes: 'border-gray-200 bg-white text-gray-900', iconClass: 'text-red-700' },
  warning: { icon: AlertTriangle, classes: 'border-gray-200 bg-white text-gray-900', iconClass: 'text-ocre-700' },
  info: { icon: Info, classes: 'border-gray-200 bg-white text-gray-900', iconClass: 'text-vino-700' },
} as const;

/** Presentación de avisos. La usan la plataforma y los módulos con estado propio (captura SEAS). */
export function ToastViewport({ toasts, onDismiss }: { toasts: ToastItem[]; onDismiss: (id: string) => void }) {
  return (
    <div className="pointer-events-none fixed bottom-6 right-4 z-[150] flex w-full max-w-sm flex-col gap-2 sm:right-6" aria-live="polite" role="status">
      {toasts.map((t) => {
        const { icon: Icon, classes, iconClass } = CONFIG[t.type];
        return (
          <div key={t.id} className={`pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 shadow-raised animate-slide-in ${classes}`}>
            <Icon size={16} className={`mt-0.5 shrink-0 ${iconClass}`} aria-hidden />
            <p className="flex-1 text-sm">{t.message}</p>
            <button type="button" onClick={() => onDismiss(t.id)} className="shrink-0 rounded p-0.5 hover:bg-black/5" aria-label="Cerrar aviso">
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => setToasts((prev) => prev.filter((x) => x.id !== id)), []);

  const notify = useCallback(
    (t: Omit<ToastItem, 'id'>) => {
      const id = Math.random().toString(36).slice(2);
      setToasts((prev) => [...prev, { ...t, id }]);
      if (t.type !== 'error') setTimeout(() => dismiss(id), 4500);
    },
    [dismiss],
  );

  const value = useMemo(() => ({ notify }), [notify]);
  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastViewport toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
}

