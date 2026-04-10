import apiClient from '../client';
import type { Goal, GoalContribution } from '@/types';

export const goalsApi = {
  /**
   * Get all goals
   */
  getAll: async (status?: 'active' | 'completed' | 'paused'): Promise<Goal[]> => {
    const params = status ? { status } : {};
    const response = await apiClient.get('/goals/', { params });
    return response.data;
  },

  /**
   * Get a single goal
   */
  getOne: async (id: number): Promise<Goal> => {
    const response = await apiClient.get<Goal>(`/goals/${id}/`);
    return response.data;
  },

  /**
   * Create a new goal
   */
  create: async (data: {
    name: string;
    target_amount: number;
    deadline?: string;
    category?: 'emergency' | 'vacations' | 'purchase' | 'retirement' | 'investment' | 'other';
    notes?: string;
  }): Promise<Goal> => {
    const response = await apiClient.post<Goal>('/goals/', data);
    return response.data;
  },

  /**
   * Update a goal
   */
  update: async (id: number, data: {
    name?: string;
    target_amount?: number;
    current_amount?: number;
    deadline?: string;
    category?: 'emergency' | 'vacations' | 'purchase' | 'retirement' | 'investment' | 'other';
    status?: 'active' | 'completed' | 'paused';
    notes?: string;
  }): Promise<Goal> => {
    const response = await apiClient.put<Goal>(`/goals/${id}/`, data);
    return response.data;
  },

  /**
   * Delete a goal
   */
  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/goals/${id}/`);
  },

  /**
   * Add contribution to goal
   */
  addContribution: async (
    goalId: number,
    data: { amount: number; contribution_date: string; notes?: string }
  ): Promise<Goal> => {
    const response = await apiClient.post<Goal>(`/goals/${goalId}/contribute/`, data);
    return response.data;
  },

  /**
   * Get contributions
   */
  getContributions: async (goalId: number): Promise<GoalContribution[]> => {
    const response = await apiClient.get<GoalContribution[]>(`/goals/${goalId}/contributions/`);
    return response.data;
  },
};
