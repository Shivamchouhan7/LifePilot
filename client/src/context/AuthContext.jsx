import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { authService } from '../services/authService';
import {
  ACCESS_TOKEN_KEY,
  AUTH_EXPIRED_EVENT,
  clearAccessToken,
  HAS_REFRESH_SESSION_KEY,
  USE_MOCK,
} from '../services/http';

const USER_STORAGE_KEY = 'lifepilot:user';
const DEFAULT_DEMO_USER = {
  id: 'usr_demo_01',
  name: 'Alex Morgan',
  email: 'alex.morgan@example.com',
  role: 'Staff Frontend Engineer',
};

const AuthContext = createContext({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  login: async () => {},
  register: async () => {},
  updateProfile: () => {},
  logout: () => {},
  authError: null,
  retryAuth: async () => {},
});

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  const restoreSession = useCallback(async () => {
    setIsLoading(true);
    setAuthError(null);
    try {
      if (USE_MOCK) {
        const token = localStorage.getItem(ACCESS_TOKEN_KEY);
        const storedUser = localStorage.getItem(USER_STORAGE_KEY);
        setUser(token ? storedUser ? JSON.parse(storedUser) : DEFAULT_DEMO_USER : null);
      } else {
        const token = localStorage.getItem(ACCESS_TOKEN_KEY);
        const hasRefreshSession = localStorage.getItem(HAS_REFRESH_SESSION_KEY);
        if (token?.startsWith('fake-jwt-token.') || (!token && !hasRefreshSession)) {
          clearAccessToken();
          localStorage.removeItem(USER_STORAGE_KEY);
          setUser(null);
          return;
        }
        const storedUser = localStorage.getItem(USER_STORAGE_KEY);
        if (storedUser) {
          setUser(JSON.parse(storedUser));
          return;
        }
        const currentUser = await authService.getCurrentUser();
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(currentUser));
        setUser(currentUser);
      }
    } catch (error) {
      if (!USE_MOCK && error.response?.status !== 401) {
        setAuthError(error.message || 'Your session could not be restored.');
      } else {
        clearAccessToken();
        setUser(null);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  useEffect(() => {
    const expireSession = () => {
      localStorage.removeItem(USER_STORAGE_KEY);
      setUser(null);
      queryClient.clear();
    };
    window.addEventListener(AUTH_EXPIRED_EVENT, expireSession);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, expireSession);
  }, [queryClient]);

  const login = async (email = 'alex.morgan@example.com', password = 'password') => {
    setIsLoading(true);
    setAuthError(null);
    try {
      let loggedUser;
      if (USE_MOCK) {
        await new Promise((resolve) => setTimeout(resolve, 200));
        const token = `fake-jwt-token.${btoa(JSON.stringify({ email, exp: Date.now() + 86400000 }))}.sig`;
        loggedUser = {
          id: 'usr_demo_01',
          name: email.split('@')[0].replace('.', ' '),
          email,
          role: 'Staff Frontend Engineer',
        };
        localStorage.setItem(ACCESS_TOKEN_KEY, token);
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(loggedUser));
      } else {
        loggedUser = (await authService.login({ email, password })).user;
      }
      queryClient.clear();
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(loggedUser));
      setUser(loggedUser);
      return loggedUser;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (userData) => {
    setIsLoading(true);
    setAuthError(null);
    try {
      if (USE_MOCK) return await login(userData.email || 'alex.morgan@example.com', userData.password);
      const session = await authService.register(userData);
      queryClient.clear();
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(session.user));
      setUser(session.user);
      return session.user;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      if (!USE_MOCK) await authService.logout();
    } catch (error) {
      toast.error(`The server could not revoke this session: ${error.message}`);
    } finally {
      clearAccessToken();
      localStorage.removeItem(USER_STORAGE_KEY);
      setUser(null);
      queryClient.clear();
    }
  };

  const updateProfile = (profile) => {
    if (!user) return;
    const updatedUser = { ...user, ...profile, email: user.email };
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updatedUser));
    setUser(updatedUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        authError,
        retryAuth: restoreSession,
        login,
        register,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
