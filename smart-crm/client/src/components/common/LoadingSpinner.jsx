import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ label = 'Loading...', size = 'md' }) {
  const sizes = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-8 w-8',
  };

  return (
    <div
      role="status"
      className="flex flex-col items-center justify-center gap-2 py-6 text-slate-500"
    >
      <Loader2 className={`animate-spin text-indigo-600 ${sizes[size] || sizes.md}`} />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}
