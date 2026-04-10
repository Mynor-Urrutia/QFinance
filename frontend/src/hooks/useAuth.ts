import { useState, useEffect } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { authApi } from '@/api/endpoints/auth';
import type { User } from '@/types';

export function useAuth() {
  const { user, isAuthenticated, isLoading, setUser, setLoading, logout } = useAuthStore();
  const [error, setError] = useState<string | null>(null);

  // Check if user is logged in on mount
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('access_token');
      if (token) {
        try {
          const userData = await authApi.getProfile();
          setUser(userData);
        } catch {
          // Token invalid, clear storage
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          setUser(null);
        }
      } else {
        setLoading(false);
      }
    };

    checkAuth();
  }, [setUser, setLoading]);

  const login = async (email: string, password: string) => {
    setError(null);
    try {
      const response = await authApi.login({ email, password });
      setUser(response.user);
      return response;
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail || 'Error al iniciar sesión';
      setError(message);
      throw err;
    }
  };

  const register = async (
    email: string,
    password: string,
    passwordConfirm: string,
    firstName?: string,
    lastName?: string
  ) => {
    setError(null);
    try {
      const response = await authApi.register({
        email,
        password,
        password_confirm: passwordConfirm,
        first_name: firstName,
        last_name: lastName,
      });
      setUser(response.user);
      return response;
    } catch (err: unknown) {
      const errorObj = (err as { response?: { data?: Record<string, string[]> } })?.response?.data;
      const message = errorObj 
        ? Object.values(errorObj).flat().join(', ') 
        : 'Error al registrarse';
      setError(message);
      throw err;
    }
  };

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } finally {
      logout();
    }
  };

  const updateProfile = async (data: Partial<User>) => {
    setError(null);
    try {
      const updatedUser = await authApi.updateProfile(data);
      setUser(updatedUser);
      return updatedUser;
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail || 'Error al actualizar perfil';
      setError(message);
      throw err;
    }
  };

  return {
    user,
    isAuthenticated,
    isLoading,
    error,
    login,
    register,
    logout: handleLogout,
    updateProfile,
  };
}
