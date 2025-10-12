import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { authAPI } from '../api/auth.api';
import type { UserProfile } from '../types/auth.types';

interface UseUserReturn {
  user: UserProfile | null;
  isLoading: boolean;
  error: string | null;
  refreshUser: () => Promise<void>;
}

/**
 * Хук для работы с данными пользователя
 * Загружает актуальную информацию о пользователе, включая компании
 */
export const useUser = (): UseUserReturn => {
  const { isAuthenticated } = useAuth();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadUser = async () => {
    if (!isAuthenticated) {
      setUser(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const userData = await authAPI.getProfile();
      setUser(userData);
    } catch (err: any) {
      console.error('Ошибка загрузки данных пользователя:', err);
      setError(err.message || 'Ошибка загрузки данных пользователя');
    } finally {
      setIsLoading(false);
    }
  };

  const refreshUser = async () => {
    await loadUser();
  };

  useEffect(() => {
    if (isAuthenticated) {
      // Если пользователь авторизован, загружаем его данные
      loadUser();
    } else {
      // Если не авторизован, очищаем данные
      setUser(null);
      setError(null);
    }
  }, [isAuthenticated]);

  return {
    user,
    isLoading,
    error,
    refreshUser,
  };
};
