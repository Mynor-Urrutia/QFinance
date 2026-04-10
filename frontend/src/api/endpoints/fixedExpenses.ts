import apiClient from '../client';
import type { FixedExpense, FixedExpenseSummary } from '@/types';

export const fixedExpensesApi = {
  /**
   * Get all fixed expenses
   */
  getAll: async (params?: { category?: string; is_active?: boolean }): Promise<FixedExpense[]> => {
    const response = await apiClient.get('/fixed-expenses/', { params });
    return response.data;
  },

  /**
   * Get fixed expense summary
   */
  getSummary: async (): Promise<FixedExpenseSummary> => {
    const response = await apiClient.get('/fixed-expenses/summary/');
    return response.data;
  },

  /**
   * Get expenses by category
   */
  getByCategory: async (category?: string): Promise<Record<string, FixedExpense[]>> => {
    const response = await apiClient.get('/fixed-expenses/by_category/', {
      params: category ? { category } : {},
    });
    return response.data;
  },

  /**
   * Get a single fixed expense
   */
  getOne: async (id: number): Promise<FixedExpense> => {
    const response = await apiClient.get<FixedExpense>(`/fixed-expenses/${id}/`);
    return response.data;
  },

  /**
   * Create a new fixed expense
   */
  create: async (data: {
    name: string;
    category: string;
    amount: number;
    currency?: 'GTQ' | 'USD' | 'MXN';
    frequency?: 'weekly' | 'biweekly' | 'monthly' | 'quarterly' | 'semiannual' | 'yearly';
    due_day?: number | null;
    start_date?: string;
    end_date?: string;
    is_active?: boolean;
    auto_pay?: boolean;
    provider?: string;
    account_number?: string;
    notes?: string;
  }): Promise<FixedExpense> => {
    const response = await apiClient.post<FixedExpense>('/fixed-expenses/', data);
    return response.data;
  },

  /**
   * Update a fixed expense
   */
  update: async (id: number, data: {
    name?: string;
    category?: string;
    amount?: number;
    currency?: 'GTQ' | 'USD' | 'MXN';
    frequency?: 'weekly' | 'biweekly' | 'monthly' | 'quarterly' | 'semiannual' | 'yearly';
    due_day?: number | null;
    start_date?: string;
    end_date?: string;
    is_active?: boolean;
    auto_pay?: boolean;
    provider?: string;
    account_number?: string;
    notes?: string;
  }): Promise<FixedExpense> => {
    const response = await apiClient.put<FixedExpense>(`/fixed-expenses/${id}/`, data);
    return response.data;
  },

  /**
   * Delete a fixed expense
   */
  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/fixed-expenses/${id}/`);
  },

  /**
   * Register a monthly payment for a fixed expense
   */
  pay: async (
    id: number,
    data: {
      date: string;
      category: number;
      account?: number;
      notes?: string;
    }
  ): Promise<{ detail: string; transaction_id: number }> => {
    const response = await apiClient.post(`/fixed-expenses/${id}/pay/`, data);
    return response.data;
  },
};
