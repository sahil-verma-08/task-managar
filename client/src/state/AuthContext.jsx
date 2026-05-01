import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { api, messageFromError } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
    } catch {
      try {
        const { data } = await api.post('/auth/refresh');
        setUser(data.user);
      } catch {
        setUser(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = async (payload) => {
    try {
      const { data } = await api.post('/auth/login', payload);
      setUser(data.user);
      toast.success('Welcome back');
      return true;
    } catch (error) {
      toast.error(messageFromError(error));
      return false;
    }
  };

  const signup = async (payload) => {
    try {
      const { data } = await api.post('/auth/signup', payload);
      setUser(data.user);
      toast.success('Account created');
      return true;
    } catch (error) {
      toast.error(messageFromError(error));
      return false;
    }
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      setUser(null);
    }
  };

  const value = useMemo(
    () => ({ user, loading, isAdmin: user?.role === 'Admin', login, signup, logout, reloadUser: loadUser }),
    [user, loading, loadUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
