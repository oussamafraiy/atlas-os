'use client';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: '#08080f', color: '#e8e8f0', fontFamily: 'system-ui, sans-serif' }}>
        <div className="flex h-screen items-center justify-center p-8" style={{ background: '#08080f' }}>
          <div className="text-center max-w-md">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6"
              style={{ background: 'linear-gradient(135deg, rgba(239,68,68,0.2), rgba(124,92,252,0.2))' }}>
              <span className="text-2xl">⚠</span>
            </div>
            <h1 className="text-xl font-bold mb-2" style={{ color: '#e8e8f0' }}>Critical Error</h1>
            <p className="text-sm mb-6" style={{ color: '#9090a8' }}>
              {error.message || 'A critical error occurred. Please reload the application.'}
            </p>
            <button
              onClick={reset}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold transition-all"
              style={{ background: '#7c5cfc', color: '#fff', boxShadow: '0 0 16px rgba(124,92,252,0.3)' }}
            >
              Reload
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
