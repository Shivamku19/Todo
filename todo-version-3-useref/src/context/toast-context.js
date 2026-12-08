import { createContext, useContext } from 'react';

export const ToastContext = createContext({
  showToast: () => {},
  removeToast: () => {},
});

export const useToast = () => useContext(ToastContext);
