import { createContext, useContext } from 'react';
import type { ToastItem } from './Toast';

export interface ToastContextValue {
  notify: (t: Omit<ToastItem, 'id'>) => void;
}

export const ToastContext = createContext<ToastContextValue | null>(null);

/** Avisos breves (éxito, error, advertencia, información). */
export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast debe usarse dentro de ToastProvider');
  return ctx;
}
