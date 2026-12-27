import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TOKEN_STORAGE_KEY } from '../services/api';
import { fetchCurrentUser, loginUser, registerFarmer } from '../services/authService';

export const AuthContext = createContext(null);

export const getRoleHomePath = (role) => {
  const map = {
    farmer: '/farmer',
    admin: '/admin',
    officer: '/officer',
  };
  return map[role] || '/login';
};

export function AuthProvider({ children }) {
  const { i18n } = useTranslation();
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)));

  const applySession = useCallback(
    (nextToken, nextUser) => {
      localStorage.setItem(TOKEN_STORAGE_KEY, nextToken);
      setToken(nextToken);
      setUser(nextUser);
      if (nextUser?.preferredLanguage) {
        i18n.changeLanguage(nextUser.preferredLanguage);
      }
    },
    [i18n]
  );

  const updateSessionUser = useCallback(
    (nextUser) => {
      setUser(nextUser);
      if (nextUser?.preferredLanguage) {
        i18n.changeLanguage(nextUser.preferredLanguage);
      }
    },
    [i18n]
  );

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    let active = true;

    const bootstrapSession = async () => {
      if (!token) {
        if (active) setLoading(false);
        return;
      }

      try {
        const currentUser = await fetchCurrentUser();
        if (active) {
          setUser(currentUser);
          if (currentUser?.preferredLanguage) {
            i18n.changeLanguage(currentUser.preferredLanguage);
          }
        }
      } catch {
        if (active) {
          logout();
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    bootstrapSession();
    return () => {
      active = false;
    };
  }, [token, i18n, logout]);

  const login = useCallback(
    async (credentials) => {
      const data = await loginUser(credentials);
      applySession(data.token, data.user);
      return data.user;
    },
    [applySession]
  );

  const register = useCallback(
    async (payload) => {
      const data = await registerFarmer(payload);
      applySession(data.token, data.user);
      return data.user;
    },
    [applySession]
  );

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(user && token),
      login,
      register,
      logout,
      updateSessionUser,
    }),
    [user, token, loading, login, register, logout, updateSessionUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
