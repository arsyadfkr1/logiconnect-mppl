import React from 'react';
import { AlertTriangle, LoaderCircle, RefreshCw } from 'lucide-react';

interface AsyncStateBannerProps {
  isLoading: boolean;
  error?: string | null;
  onRetry?: () => void;
}

export const AsyncStateBanner: React.FC<AsyncStateBannerProps> = ({
  isLoading,
  error,
  onRetry,
}) => {
  if (!isLoading && !error) return null;

  return (
    <div
      className={`mx-4 mt-4 rounded-xl border px-4 py-3 text-xs lg:mx-8 ${
        error
          ? 'border-rose-200 bg-rose-50 text-rose-800'
          : 'border-sky-200 bg-sky-50 text-sky-800'
      }`}
      role={error ? 'alert' : 'status'}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {error ? (
            <AlertTriangle className="h-4 w-4 shrink-0" />
          ) : (
            <LoaderCircle className="h-4 w-4 shrink-0 animate-spin" />
          )}
          <span className="font-semibold">
            {error || 'Memuat data LogiConnect dari cloud...'}
          </span>
        </div>
        {error && onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="flex shrink-0 items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-2.5 py-1.5 font-bold hover:bg-rose-100"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Coba Lagi
          </button>
        )}
      </div>
    </div>
  );
};
