import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fixedExpensesApi } from '@/api/endpoints/fixedExpenses';
import toast from 'react-hot-toast';

export function useFixedExpenses(params?: { category?: string; is_active?: boolean }) {
  return useQuery({
    queryKey: ['fixedExpenses', params],
    queryFn: () => fixedExpensesApi.getAll(params),
  });
}

export function useFixedExpenseSummary() {
  return useQuery({
    queryKey: ['fixedExpenses', 'summary'],
    queryFn: fixedExpensesApi.getSummary,
  });
}

export function useFixedExpense(id: number) {
  return useQuery({
    queryKey: ['fixedExpense', id],
    queryFn: () => fixedExpensesApi.getOne(id),
    enabled: !!id,
  });
}

export function useCreateFixedExpense() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: fixedExpensesApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fixedExpenses'] });
      toast.success('Gasto fijo creado');
    },
    onError: () => {
      toast.error('Error al crear el gasto fijo');
    },
  });
}

export function useUpdateFixedExpense() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }: { 
      id: number; 
      data: Parameters<typeof fixedExpensesApi.update>[1];
    }) => fixedExpensesApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fixedExpenses'] });
      toast.success('Gasto fijo actualizado');
    },
    onError: () => {
      toast.error('Error al actualizar el gasto fijo');
    },
  });
}

export function useDeleteFixedExpense() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: fixedExpensesApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fixedExpenses'] });
      toast.success('Gasto fijo eliminado');
    },
    onError: () => {
      toast.error('Error al eliminar el gasto fijo');
    },
  });
}

export function usePayFixedExpense() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: {
      id: number;
      data: Parameters<typeof fixedExpensesApi.pay>[1];
    }) => fixedExpensesApi.pay(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accounts'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      toast.success('Pago registrado correctamente');
    },
    onError: () => {
      toast.error('Error al registrar el pago');
    },
  });
}
