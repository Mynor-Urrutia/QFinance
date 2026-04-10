import apiClient, { setTokens, clearTokens } from '../client';
import type { AuthResponse, LoginRequest, RegisterRequest, User } from '@/types';

export const authApi = {
  /**
   * Register a new user
   */
  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>('/auth/register/', data);
    setTokens(response.data.access_token, response.data.refresh_token);
    return response.data;
  },

  /**
   * Login with email and password
   */
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>('/auth/login/', data);
    setTokens(response.data.access_token, response.data.refresh_token);
    return response.data;
  },

  /**
   * Logout and blacklist refresh token
   */
  logout: async (): Promise<void> => {
    const refresh = localStorage.getItem('refresh_token');
    if (refresh) {
      try {
        await apiClient.post('/auth/logout/', { refresh });
      } catch {
        // Ignore errors on logout
      }
    }
    clearTokens();
  },

  /**
   * Get current user profile
   */
  getProfile: async (): Promise<User> => {
    const response = await apiClient.get<User>('/auth/profile/');
    return response.data;
  },

  /**
   * Update user profile
   */
  updateProfile: async (data: Partial<User>): Promise<User> => {
    const response = await apiClient.put<User>('/auth/profile/', data);
    return response.data;
  },

  /**
   * Link Telegram account
   */
  linkTelegram: async (chatId: string): Promise<void> => {
    await apiClient.post('/auth/telegram/link/', { chat_id: chatId });
  },
};
