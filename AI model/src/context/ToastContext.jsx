import { createContext, useCallback, useMemo, useState } from 'react';
import ToastContainer from '../components/ToastContainer';
import { generateId } from '../utils/helpers';

export const ToastContext = createContext(null);

const TOAST_DURATION = 3500;

/** Provides showToast(message, type) to the whole app. type: success | error | warning | info */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'success') => {
      const id = generateId('toast');
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => removeToast(id), TOAST_DURATION);
    },
    [removeToast],
  );

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastContainer toasts={toasts} onClose={removeToast} />
    </ToastContext.Provider>
  );
}
