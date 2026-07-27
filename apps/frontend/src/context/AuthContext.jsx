import { createContext, useState, useCallback } from 'react';
import { post, get, put } from '../services/api';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const register = useCallback(async (email, password, confirm_password) => {
    setLoading(true);
    setError(null);
    try {
      const res = await post('/auth/register', { email, password, confirm_password });
      setUser(res.data.user);
      return res;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const res = await post('/auth/login', { email, password });
      setUser(res.data.user);
      return res;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    setLoading(true);
    try {
      await post('/auth/logout');
    } finally {
      setUser(null);
      setLoading(false);
    }
  }, []);

  const changePassword = useCallback(async (current_password, new_password, confirm_new_password) => {
    setLoading(true);
    setError(null);
    try {
      await post('/auth/change-password', { current_password, new_password, confirm_new_password });
      setUser(null);
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateProfile = useCallback(async (data) => {
    setLoading(true);
    setError(null);
    try {
      const res = await put('/auth/me', data);
      setUser(res.data.user);
      return res;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchUser = useCallback(async () => {
    try {
      const res = await get('/auth/me');
      setUser(res.data.user);
    } catch {
      setUser(null);
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return (
    <AuthContext.Provider value={{
      user, loading, error, setUser,
      register, login, logout, changePassword, updateProfile, fetchUser, clearError,
    }}>
      {children}
    </AuthContext.Provider>
  );
}
