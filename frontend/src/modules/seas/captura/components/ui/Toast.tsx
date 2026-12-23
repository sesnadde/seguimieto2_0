import { ToastViewport } from '@/shared/ui/Toast';
import { useApp } from '../../contexts/AppContext';

// Los avisos del módulo conservan su estado propio (AppContext) y se presentan
// con el componente común de la plataforma.
export function ToastContainer() {
  const { toasts, removeToast } = useApp();
  return <ToastViewport toasts={toasts} onDismiss={removeToast} />;
}
