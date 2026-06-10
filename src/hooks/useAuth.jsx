import { createContext, useContext, useState, useCallback } from 'react';
import { authService } from '../api/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('authUser');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => localStorage.getItem('authToken') || null);

  const login = useCallback(async (credentials) => {
    const response = await authService.login(credentials);
    const { accessToken, ...userData } = response.data;
    const newToken = accessToken ?? response.data.token;

    if (!newToken) {
      throw new Error('Token de autenticação não retornado pela API.');
    }

    localStorage.setItem('authToken', newToken);
    localStorage.setItem('authUser', JSON.stringify(userData));

    setToken(newToken);
    setUser(userData);

    return response;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('authUser');
    setToken(null);
    setUser(null);
  }, []);

  const register = useCallback(async (data) => {
    return authService.register(data);
  }, []);

  const isAuthenticated = Boolean(token);

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
