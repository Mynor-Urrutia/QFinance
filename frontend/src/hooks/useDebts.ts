import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { debtsApi } from '@/api/endpoints/debts';
import toast from 'react-hot-toast';

export function useDebts() {
  return useQuery({
    queryKey: ['debts'],
    queryFn: debtsApi.getAll,
  });
}

export function useDebt(id: number) {
  return useQuery({
    queryKey: ['debt', id],
    queryFn: () => debtsApi.getOne(id),
    enabled: !!id,
  });
}

export function useCreateDebt() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: debtsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['debts'] });
      toast.success('Deuda creada correctamente');
    },
    onError: () => {
      toast.error('Error al crear la deuda');
    },
  });
}

export function useUpdateDebt() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Parameters<typeof debtsApi.update>[1] }) =>
      debtsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['debts'] });
      queryClient.invalidateQueries({ queryKey: ['debt'] });
      toast.success('Deuda actualizada');
    },
    onError: () => {
      toast.error('Error al actualizar la deuda');
    },
  });
}

export function useDeleteDebt() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: debtsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['debts'] });
      toast.success('Deuda eliminada');
    },
    onError: () => {
      toast.error('Error al eliminar la deuda');
    },
  });
}

export function useAddDebtPayment() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ debtId, data }: { 
      debtId: number; 
      data: { 
        amount: number; 
        principal_amount?: number;
        interest_amount?: number;
        is_minimum_payment?: boolean;
        payment_date: string; 
        notes?: string 
      } 
    }) =>
      debtsApi.addPayment(debtId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['debts'] });
      queryClient.invalidateQueries({ queryKey: ['debt'] });
      toast.success('Pago registrado');
    },
    onError: () => {
      toast.error('Error al registrar el pago');
    },
  });
}
