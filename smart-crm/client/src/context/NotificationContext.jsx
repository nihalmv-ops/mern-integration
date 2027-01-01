import { createContext, useCallback, useContext, useRef, useState } from 'react';

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([]);
  const nextIdRef = useRef(1);

  const dismissNotification = useCallback((id) => {
    setNotifications((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback(
    (message, type = 'info', duration = 4000) => {
      if (!message) return;
      const id = nextIdRef.current;
      nextIdRef.current += 1;

      setNotifications((prev) => [...prev, { id, message, type }]);

      if (duration > 0) {
        window.setTimeout(() => {
          dismissNotification(id);
        }, duration);
      }
    },
    [dismissNotification]
  );

  const showSuccess = useCallback(
    (message) => notify(message, 'success'),
    [notify]
  );
  const showError = useCallback(
    (message) => notify(message, 'error', 5500),
    [notify]
  );
  const showInfo = useCallback((message) => notify(message, 'info'), [notify]);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        notify,
        showSuccess,
        showError,
        showInfo,
        dismissNotification,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
}
