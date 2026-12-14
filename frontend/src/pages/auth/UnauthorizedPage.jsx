import { ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../hooks/useAuth';
import { getRoleHomePath } from '../../context/AuthContext';

export function UnauthorizedPage() {
  const { t } = useTranslation();
  const { user, isAuthenticated } = useAuth();

  return (
    <div className="mx-auto flex max-w-md flex-1 flex-col items-center justify-center py-12 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
        <ShieldAlert className="h-7 w-7" />
      </div>
      <h1 className="mt-4 text-2xl font-bold text-stone-900">{t('common.unauthorizedTitle')}</h1>
      <p className="mt-2 text-sm text-stone-600">{t('common.unauthorizedDesc')}</p>
      <Link
        to={isAuthenticated ? getRoleHomePath(user.role) : '/login'}
        className="mt-6 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-800"
      >
        {t('common.goToDashboard')}
      </Link>
    </div>
  );
}
