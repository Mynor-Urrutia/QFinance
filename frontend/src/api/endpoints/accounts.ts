import apiClient from '../client';
import type { Account, AccountTransaction, AccountSummary } from '@/types';

export const accountsApi = {
  /**
   * Get all accounts
   */
  getAll: async (params?: { type?: string; active?: boolean }): Promise<Account[]> => {
    const response = await apiClient.get('/accounts/', { params });
    return response.data;
  },

  /**
   * Get account summary
   */
  getSummary: async (): Promise<AccountSummary> => {
    const response = await apiClient.get('/accounts/summary/');
    return response.data;
  },

  /**
   * Get a single account
   */
  getOne: async (id: number): Promise<Account> => {
    const response = await apiClient.get<Account>(`/accounts/${id}/`);
    return response.data;
  },

  /**
   * Create a new account
   */
  create: async (data: {
    name: string;
    type: 'checking' | 'savings' | 'cash' | 'credit_card' | 'investment' | 'other';
    currency?: 'GTQ' | 'USD' | 'MXN';
    balance?: string | number;
    initial_balance?: string | number;
    credit_limit?: string | number;
    color?: string;
    icon?: string;
    institution?: string;
    is_active?: boolean;
    include_in_total?: boolean;
  }): Promise<Account> => {
    const response = await apiClient.post<Account>('/accounts/', data);
    return response.data;
  },

  /**
   * Update an account
   */
  update: async (id: number, data: {
    name?: string;
    type?: 'checking' | 'savings' | 'cash' | 'credit_card' | 'investment' | 'other';
    currency?: 'GTQ' | 'USD' | 'MXN';
    balance?: string | number;
    color?: string;
    institution?: string;
    is_active?: boolean;
    include_in_total?: boolean;
  }): Promise<Account> => {
    const response = await apiClient.put<Account>(`/accounts/${id}/`, data);
    return response.data;
  },

  /**
   * Delete an account
   */
  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/accounts/${id}/`);
  },

  /**
   * Add transaction to account
   */
  addTransaction: async (
    accountId: number,
    data: {
      transaction_type: 'deposit' | 'withdrawal' | 'transfer_in' | 'transfer_out' | 'adjustment';
      amount: number;
      description?: string;
      date: string;
    }
  ): Promise<AccountTransaction> => {
    const response = await apiClient.post<AccountTransaction>(
      `/accounts/${accountId}/transactions/`,
      data
    );
    return response.data;
  },

  /**
   * Transfer funds between accounts atomically (single backend call)
   */
  transfer: async (
    sourceAccountId: number,
    data: {
      target_account: number;
      amount: number;
      description?: string;
      date: string;
    }
  ): Promise<AccountTransaction> => {
    const response = await apiClient.post<AccountTransaction>(
      `/accounts/${sourceAccountId}/transfer/`,
      data
    );
    return response.data;
  },

  /**
   * Pay consumed balance on a credit card
   */
  payCard: async (
    accountId: number,
    data: {
      amount: number;
      payment_date: string;
      payment_method: 'account' | 'bank_agency';
      source_account_id?: number;
      bank_receipt?: string;
      notes?: string;
    }
  ): Promise<Account> => {
    const response = await apiClient.post<Account>(
      `/accounts/${accountId}/pay_card/`,
      data
    );
    return response.data;
  },
};
