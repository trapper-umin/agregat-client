import axiosInstance from './axios.config';
import type { LoginRequest, LoginResponse, RegisterRequest, UserProfile } from '../types/auth.types';

/**
 * API сервис для работы с авторизацией и регистрацией
 */
class AuthAPI {
  private readonly baseURL = '/api/v1/auth';

  /**
   * Регистрация нового пользователя
   */
  async register(data: RegisterRequest): Promise<LoginResponse> {
    const response = await axiosInstance.post<LoginResponse>(
      `${this.baseURL}/register`,
      data
    );
    return response.data;
  }

  /**
   * Вход в систему
   */
  async login(data: LoginRequest): Promise<LoginResponse> {
    const response = await axiosInstance.post<LoginResponse>(
      `${this.baseURL}/login`,
      data
    );
    return response.data;
  }

  /**
   * Выход из системы
   */
  async logout(refreshToken: string): Promise<void> {
    await axiosInstance.post(`${this.baseURL}/logout`, {
      refreshToken,
    });
  }

  /**
   * Выход со всех устройств
   */
  async logoutAll(): Promise<void> {
    await axiosInstance.post(`${this.baseURL}/logout-all`);
  }

  /**
   * Получение профиля пользователя
   */
  async getProfile(): Promise<UserProfile> {
    const response = await axiosInstance.get<UserProfile>(
      `${this.baseURL}/profile`
    );
    return response.data;
  }

  /**
   * Обновление токена
   */
  async refreshToken(refreshToken: string): Promise<LoginResponse> {
    const response = await axiosInstance.post<LoginResponse>(
      `${this.baseURL}/refresh`,
      { refreshToken }
    );
    return response.data;
  }

  /**
   * Регистрация компании как поставщика
   */
  async becomeSeller(data: {
    isLegalEntity: boolean;
    legalName: string;
    inn: string;
    kpp?: string;
    ogrn?: string;
    legalAddress?: string;
    actualAddress?: string;
    phone?: string;
    email?: string;
    website?: string;
    description?: string;
  }): Promise<UserProfile> {
    const response = await axiosInstance.post<UserProfile>(
      `${this.baseURL}/become-seller`,
      data
    );
    return response.data;
  }
}

// Экспортируем единственный экземпляр API
export const authAPI = new AuthAPI();

