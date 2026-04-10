import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { transactionsApi } from '@/api/endpoints/transactions';
import toast from 'react-hot-toast';

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: transactionsApi.getCategories,
  });
}

export function useTransactions(params?: {
  date_from?: string;
  date_to?: string;
  type?: 'income' | 'expense';
  category?: number;
}) {
  return useQuery({
    queryKey: ['transactions', params],
    queryFn: () => transactionsApi.getAll(params),
  });
}

export function useTransaction(id: number) {
  return useQuery({
    queryKey: ['transaction', id],
    queryFn: () => transactionsApi.getOne(id),
    enabled: !!id,
  });
}

export function useSummary() {
  return useQuery({
    queryKey: ['transactions', 'summary'],
    queryFn: transactionsApi.getSummary,
  });
}

export function useCreateTransaction() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: transactionsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['transactions', 'summary'] });
      queryClient.invalidateQueries({ queryKey: ['accounts'] });
      toast.success('Transacción creada');
    },
    onError: (error: any) => {
      // Handle insufficient balance error from backend
      if (error.response?.data?.account) {
        toast.error(error.response.data.account);
      } else {
        toast.error('Error al crear transacción');
      }
    },
  });
}

export function useUpdateTransaction() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Parameters<typeof transactionsApi.update>[1] }) =>
      transactionsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['transactions', 'summary'] });
      toast.success('Transacción actualizada');
    },
    onError: () => {
      toast.error('Error al actualizar transacción');
    },
  });
}

export function useDeleteTransaction() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: transactionsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['transactions', 'summary'] });
      toast.success('Transacción eliminada');
    },
    onError: () => {
      toast.error('Error al eliminar transacción');
    },
  });
}
