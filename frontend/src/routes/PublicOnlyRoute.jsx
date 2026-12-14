import { Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../hooks/useAuth';
import { getRoleHomePath } from '../context/AuthContext';

export function PublicOnlyRoute({ children }) {
  const { t } = useTranslation();
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center py-20 text-sm font-medium text-stone-600">
        {t('common.loading')}
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to={getRoleHomePath(user.role)} replace />;
  }

  return children;
}
