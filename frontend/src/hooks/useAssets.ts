import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { assetsApi } from '@/api/endpoints/assets';
import toast from 'react-hot-toast';

export function useAssets(params?: { type?: string; active?: boolean }) {
  return useQuery({
    queryKey: ['assets', params],
    queryFn: () => assetsApi.getAll(params),
  });
}

export function useAssetSummary() {
  return useQuery({
    queryKey: ['assets', 'summary'],
    queryFn: assetsApi.getSummary,
  });
}

export function useAsset(id: number) {
  return useQuery({
    queryKey: ['asset', id],
    queryFn: () => assetsApi.getOne(id),
    enabled: !!id,
  });
}

export function useCreateAsset() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: assetsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assets'] });
      toast.success('Activo creado');
    },
    onError: () => {
      toast.error('Error al crear el activo');
    },
  });
}

export function useUpdateAsset() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Parameters<typeof assetsApi.update>[1] }) =>
      assetsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assets'] });
      toast.success('Activo actualizado');
    },
    onError: () => {
      toast.error('Error al actualizar el activo');
    },
  });
}

export function useDeleteAsset() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: assetsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assets'] });
      toast.success('Activo eliminado');
    },
    onError: () => {
      toast.error('Error al eliminar el activo');
    },
  });
}

export function useUpdateAssetValue() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ assetId, data }: { 
      assetId: number; 
      data: Parameters<typeof assetsApi.updateValue>[1];
    }) => assetsApi.updateValue(assetId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assets'] });
      toast.success('Valor actualizado');
    },
    onError: () => {
      toast.error('Error al actualizar el valor');
    },
  });
}
