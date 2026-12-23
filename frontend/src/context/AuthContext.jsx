import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getCurrentUser, loginUser, registerUser } from '../api/auth/authApi';
import { getToken, setToken } from '../api/axiosInstance';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadSession = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const res = await getCurrentUser();
      setUser(res.user);
    } catch {
      setToken('');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  const register = async (name, email, password) => {
    const res = await registerUser({ name, email, password });
    setToken(res.token);
    setUser(res.user);
    return res;
  };

  const login = async (email, password) => {
    const res = await loginUser({ email, password });
    setToken(res.token);
    setUser(res.user);
    return res;
  };

  const logout = () => {
    setToken('');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, isAuthenticated: Boolean(user), register, login, logout, refreshSession: loadSession }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
