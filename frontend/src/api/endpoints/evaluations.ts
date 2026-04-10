import apiClient from '../client';
import type { PurchaseEvaluation, EvaluatePurchaseRequest } from '@/types';

export const evaluationsApi = {
  /**
   * Evaluate a purchase
   */
  evaluate: async (data: EvaluatePurchaseRequest): Promise<PurchaseEvaluation> => {
    const response = await apiClient.post<PurchaseEvaluation>('/evaluations/evaluate/', data);
    return response.data;
  },

  /**
   * Get evaluation history
   */
  getHistory: async (): Promise<PurchaseEvaluation[]> => {
    const response = await apiClient.get<PurchaseEvaluation[]>('/evaluations/history/');
    return response.data;
  },

  /**
   * Get a single evaluation
   */
  getOne: async (id: number): Promise<PurchaseEvaluation> => {
    const response = await apiClient.get<PurchaseEvaluation>(`/evaluations/${id}/`);
    return response.data;
  },
};
