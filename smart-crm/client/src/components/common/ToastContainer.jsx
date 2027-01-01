import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useNotification } from '../../context/NotificationContext';

const TYPE_STYLES = {
  success: {
    container: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    icon: CheckCircle2,
    iconColor: 'text-emerald-600',
  },
  error: {
    container: 'border-red-200 bg-red-50 text-red-900',
    icon: AlertCircle,
    iconColor: 'text-red-600',
  },
  info: {
    container: 'border-indigo-200 bg-indigo-50 text-indigo-900',
    icon: Info,
    iconColor: 'text-indigo-600',
  },
};

export default function ToastContainer() {
  const { notifications, dismissNotification } = useNotification();

  if (notifications.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="fixed bottom-4 right-4 z-50 flex w-[min(92vw,24rem)] flex-col gap-2.5"
    >
      {notifications.map((item) => {
        const style = TYPE_STYLES[item.type] || TYPE_STYLES.info;
        const Icon = style.icon;

        return (
          <div
            key={item.id}
            role="status"
            className={`flex items-start gap-3 rounded-xl border px-4 py-3 shadow-lg ${style.container}`}
          >
            <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${style.iconColor}`} />
            <p className="flex-1 text-sm font-medium">{item.message}</p>
            <button
              type="button"
              onClick={() => dismissNotification(item.id)}
              aria-label="Dismiss notification"
              className="rounded-md p-1 opacity-70 hover:bg-black/5 hover:opacity-100 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
