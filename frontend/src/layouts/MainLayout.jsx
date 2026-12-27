import { BellRing, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Navbar } from '../components/common/Navbar';
import { useSocket } from '../hooks/useSocket';

export function MainLayout({ children }) {
  const { t } = useTranslation();
  const { latestToast, dismissToast } = useSocket();

  return (
    <div className="flex min-h-screen flex-col bg-stone-50">
      <Navbar />

      {latestToast && (
        <div className="fixed bottom-5 right-5 z-50 w-full max-w-sm px-4 sm:px-0">
          <div className="flex items-start gap-3 rounded-2xl border border-emerald-300 bg-emerald-900 p-4 text-white shadow-xl">
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-400 text-stone-900">
              <BellRing className="h-4 w-4" />
            </span>
            <div className="flex-1 text-xs">
              <p className="font-bold text-amber-200">{latestToast.title}</p>
              <p className="mt-0.5 leading-relaxed text-emerald-50">{latestToast.message}</p>
            </div>
            <button
              type="button"
              onClick={dismissToast}
              aria-label="Close notification"
              className="rounded-lg p-1 text-emerald-200 hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-8 sm:px-6">
        {children}
      </main>
      <footer className="border-t border-stone-200 bg-white py-4 text-center text-xs text-stone-500">
        {t('app.footer')}
      </footer>
    </div>
  );
}
