import apiClient from '../client';
import type { Transaction, TransactionSummary, Category } from '@/types';

export const transactionsApi = {
  /**
   * Get all transactions
   */
  getAll: async (params?: {
    date_from?: string;
    date_to?: string;
    type?: 'income' | 'expense';
    category?: number;
  }): Promise<Transaction[]> => {
    const response = await apiClient.get('/transactions/', { params });
    // Handle both paginated and non-paginated responses
    const data = response.data;
    if (Array.isArray(data)) {
      return data;
    }
    return data.results || [];
  },

  /**
   * Get a single transaction
   */
  getOne: async (id: number): Promise<Transaction> => {
    const response = await apiClient.get<Transaction>(`/transactions/${id}/`);
    return response.data;
  },

  /**
   * Create a new transaction
   */
  create: async (data: {
    type: 'income' | 'expense';
    amount: number;
    currency?: 'GTQ' | 'USD' | 'MXN';
    category: number;
    account?: number;
    description?: string;
    date: string;
    tags?: string[];
  }): Promise<Transaction> => {
    const response = await apiClient.post<Transaction>('/transactions/', data);
    return response.data;
  },

  /**
   * Update a transaction
   */
  update: async (
    id: number,
    data: {
      type?: 'income' | 'expense';
      amount?: number;
      currency?: 'GTQ' | 'USD' | 'MXN';
      category?: number;
      account?: number | null;
      description?: string;
      date?: string;
      tags?: string[];
    }
  ): Promise<Transaction> => {
    const response = await apiClient.put<Transaction>(`/transactions/${id}/`, data);
    return response.data;
  },

  /**
   * Delete a transaction
   */
  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/transactions/${id}/`);
  },

  /**
   * Get transaction summary
   */
  getSummary: async (): Promise<TransactionSummary> => {
    const response = await apiClient.get<TransactionSummary>('/transactions/summary/');
    return response.data;
  },

  /**
   * Get all categories
   */
  getCategories: async (): Promise<Category[]> => {
    const response = await apiClient.get('/transactions/categories/');
    return response.data;
  },

  /**
   * Create a category
   */
  createCategory: async (data: {
    name: string;
    type: 'income' | 'expense';
    icon?: string;
    color?: string;
  }): Promise<Category> => {
    const response = await apiClient.post<Category>('/transactions/categories/', data);
    return response.data;
  },
};
