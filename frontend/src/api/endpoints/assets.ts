import apiClient from '../client';
import type { Asset, AssetSummary } from '@/types';

export const assetsApi = {
  /**
   * Get all assets
   */
  getAll: async (params?: { type?: string; active?: boolean }): Promise<Asset[]> => {
    const response = await apiClient.get('/assets/', { params });
    return response.data;
  },

  /**
   * Get asset summary
   */
  getSummary: async (): Promise<AssetSummary> => {
    const response = await apiClient.get('/assets/summary/');
    return response.data;
  },

  /**
   * Get a single asset
   */
  getOne: async (id: number): Promise<Asset> => {
    const response = await apiClient.get<Asset>(`/assets/${id}/`);
    return response.data;
  },

  /**
   * Create a new asset
   */
  create: async (data: {
    name: string;
    asset_type: 'property' | 'vehicle' | 'investment' | 'crypto' | 'gold' | 'jewelry' | 'collectible' | 'other';
    description?: string;
    purchase_value: number;
    current_value?: number;
    currency?: 'GTQ' | 'USD' | 'MXN';
    purchase_date?: string;
    location?: string;
    documentation?: string;
    depreciation_rate?: number;
    appreciation_rate?: number;
    is_active?: boolean;
    include_in_total?: boolean;
  }): Promise<Asset> => {
    const response = await apiClient.post<Asset>('/assets/', {
      current_value: data.current_value ?? data.purchase_value,
      ...data,
    });
    return response.data;
  },

  /**
   * Update an asset
   */
  update: async (id: number, data: {
    name?: string;
    asset_type?: 'property' | 'vehicle' | 'investment' | 'crypto' | 'gold' | 'jewelry' | 'collectible' | 'other';
    description?: string;
    purchase_value?: number;
    current_value?: number;
    currency?: 'GTQ' | 'USD' | 'MXN';
    purchase_date?: string;
    location?: string;
    documentation?: string;
    is_active?: boolean;
    include_in_total?: boolean;
  }): Promise<Asset> => {
    const response = await apiClient.put<Asset>(`/assets/${id}/`, data);
    return response.data;
  },

  /**
   * Delete an asset
   */
  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/assets/${id}/`);
  },

  /**
   * Update asset value (add valuation)
   */
  updateValue: async (
    assetId: number,
    data: { value: number; valuation_date: string; notes?: string }
  ): Promise<Asset> => {
    const response = await apiClient.post<Asset>(`/assets/${assetId}/update_value/`, data);
    return response.data;
  },
};
