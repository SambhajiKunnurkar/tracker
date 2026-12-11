import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi } from '../api/services';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('track_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('track_token'));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('track_token')));

  const persistAuth = useCallback((nextUser, nextToken) => {
    setUser(nextUser);
    if (nextUser) {
      localStorage.setItem('track_user', JSON.stringify(nextUser));
    } else {
      localStorage.removeItem('track_user');
    }
    if (nextToken !== undefined) {
      setToken(nextToken);
      if (nextToken) {
        localStorage.setItem('track_token', nextToken);
      } else {
        localStorage.removeItem('track_token');
      }
    }
  }, []);

  useEffect(() => {
    const verifyToken = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await authApi.getMe();
        persistAuth(res.data.user);
      } catch {
        persistAuth(null, null);
      } finally {
        setLoading(false);
      }
    };
    verifyToken();
  }, [token, persistAuth]);

  const login = async (credentials) => {
    const res = await authApi.login(credentials);
    persistAuth(res.data.user, res.data.token);
    return res;
  };

  const signup = async (payload) => {
    const res = await authApi.signup(payload);
    persistAuth(res.data.user, res.data.token);
    return res;
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // Ignore network errors on logout
    } finally {
      persistAuth(null, null);
    }
  };

  const updateUserState = (nextUser) => {
    persistAuth(nextUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        login,
        signup,
        logout,
        updateUserState,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
