import apiClient from '../client';
import type { Debt, DebtPayment } from '@/types';

export const debtsApi = {
  /**
   * Get all debts
   */
  getAll: async (): Promise<Debt[]> => {
    const response = await apiClient.get('/debts/');
    return response.data;
  },

  /**
   * Get a single debt
   */
  getOne: async (id: number): Promise<Debt> => {
    const response = await apiClient.get<Debt>(`/debts/${id}/`);
    return response.data;
  },

  /**
   * Create a new debt
   */
  create: async (data: {
    creditor_name: string;
    debt_type?: 'credit_card' | 'personal_loan' | 'mortgage' | 'auto_loan' | 'student_loan' | 'other';
    original_amount: number;
    remaining_amount?: number;
    interest_rate?: number;
    minimum_payment?: number;
    monthly_payment?: number;
    due_day: number;
    start_date?: string;
    notes?: string;
  }): Promise<Debt> => {
    const response = await apiClient.post<Debt>('/debts/', {
      remaining_amount: data.remaining_amount ?? data.original_amount,
      ...data,
    });
    return response.data;
  },

  /**
   * Update a debt
   */
  update: async (id: number, data: {
    creditor_name?: string;
    debt_type?: 'credit_card' | 'personal_loan' | 'mortgage' | 'auto_loan' | 'student_loan' | 'other';
    original_amount?: number;
    remaining_amount?: number;
    interest_rate?: number;
    minimum_payment?: number;
    monthly_payment?: number;
    due_day?: number;
    start_date?: string;
    end_date?: string;
    status?: 'active' | 'paid' | 'overdue';
    notes?: string;
  }): Promise<Debt> => {
    const response = await apiClient.put<Debt>(`/debts/${id}/`, data);
    return response.data;
  },

  /**
   * Delete a debt
   */
  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/debts/${id}/`);
  },

  /**
   * Register a payment
   */
  addPayment: async (
    debtId: number,
    data: {
      amount: number;
      principal_amount?: number;
      interest_amount?: number;
      is_minimum_payment?: boolean;
      payment_date: string;
      notes?: string;
    }
  ): Promise<Debt> => {
    const response = await apiClient.post<Debt>(`/debts/${debtId}/payments/`, data);
    return response.data;
  },

  /**
   * Get payment history
   */
  getPayments: async (debtId: number): Promise<DebtPayment[]> => {
    const response = await apiClient.get<DebtPayment[]>(`/debts/${debtId}/payments/`);
    return response.data;
  },

  /**
   * Partial update (PATCH)
   */
  patch: async (id: number, data: {
    due_day?: number;
    minimum_payment?: number | null;
    monthly_payment?: number | null;
    status?: 'active' | 'paid' | 'overdue';
    notes?: string;
  }): Promise<Debt> => {
    const response = await apiClient.patch<Debt>(`/debts/${id}/`, data);
    return response.data;
  },
};
