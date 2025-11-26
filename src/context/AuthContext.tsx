import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { apiClient } from '../api/client';
import type { UserProfile, LoginDto, RegisterDto, UserRole } from '../types';

// Функция для декодирования JWT токена
const decodeJWT = (token: string): any | null => {
  try {
    const base64Url = token.split('.')[1];
    if (!base64Url) return null;
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    return null;
  }
};

interface AuthContextType {
  user: UserProfile | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (data: LoginDto) => Promise<void>;
  register: (data: RegisterDto) => Promise<void>;
  logout: () => void;
  hasRole: (role: UserRole) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      const storedToken = localStorage.getItem('token');
      if (storedToken) {
        try {
          const userProfile = await apiClient.getUserProfile();
          setUser(userProfile);
          setToken(storedToken);
        } catch (error) {
          // Если эндпоинт не работает, пытаемся декодировать токен
          const decoded = decodeJWT(storedToken);
          if (decoded) {
            setUser({
              sub: decoded.sub || decoded.username || 'user',
              roles: decoded.roles || [],
            });
            setToken(storedToken);
          } else {
            // Токен невалиден
            localStorage.removeItem('token');
            setToken(null);
          }
        }
      }
      setIsLoading(false);
    };

    loadUser();
  }, []);

  const login = async (data: LoginDto) => {
    const response = await apiClient.login(data);
    localStorage.setItem('token', response.token);
    setToken(response.token);
    try {
      const userProfile = await apiClient.getUserProfile();
      setUser(userProfile);
    } catch (error) {
      // Если эндпоинт не работает, создаем базовый профиль из токена
      const decoded = decodeJWT(response.token);
      if (decoded) {
        setUser({
          sub: decoded.sub || decoded.username || 'user',
          roles: decoded.roles || [],
        });
      }
    }
  };

  const register = async (data: RegisterDto) => {
    const response = await apiClient.register(data);
    localStorage.setItem('token', response.token);
    setToken(response.token);
    try {
      const userProfile = await apiClient.getUserProfile();
      setUser(userProfile);
    } catch (error) {
      // Если эндпоинт не работает, создаем базовый профиль из токена
      const decoded = decodeJWT(response.token);
      if (decoded) {
        setUser({
          sub: decoded.sub || decoded.username || data.username,
          roles: decoded.roles || [data.role],
        });
      }
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  const hasRole = (role: UserRole): boolean => {
    if (!user || !user.roles) return false;
    // Проверяем роли в разных форматах (ROLE_CLIENT, CLIENT, etc.)
    return user.roles.some((userRole) => {
      const normalizedRole = userRole.replace('ROLE_', '').toUpperCase();
      const normalizedTarget = role.toUpperCase();
      return normalizedRole === normalizedTarget || userRole === role;
    });
  };

  const value: AuthContextType = {
    user,
    token,
    isAuthenticated: !!token,
    isLoading,
    login,
    register,
    logout,
    hasRole,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

