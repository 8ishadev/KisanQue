import { useTranslation } from 'react-i18next';
import { Navbar } from '../components/common/Navbar';

export function MainLayout({ children }) {
  const { t } = useTranslation();

  return (
    <div className="flex min-h-screen flex-col bg-stone-50">
      <Navbar />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-8 sm:px-6">
        {children}
      </main>
      <footer className="border-t border-stone-200 bg-white py-4 text-center text-xs text-stone-500">
        {t('app.footer')}
      </footer>
    </div>
  );
}
