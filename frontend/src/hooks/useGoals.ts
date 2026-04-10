import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { goalsApi } from '@/api/endpoints/goals';
import toast from 'react-hot-toast';

export function useGoals(status?: 'active' | 'completed' | 'paused') {
  return useQuery({
    queryKey: ['goals', status],
    queryFn: () => goalsApi.getAll(status),
  });
}

export function useGoal(id: number) {
  return useQuery({
    queryKey: ['goal', id],
    queryFn: () => goalsApi.getOne(id),
    enabled: !!id,
  });
}

export function useCreateGoal() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: goalsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
      toast.success('Meta creada');
    },
    onError: () => {
      toast.error('Error al crear la meta');
    },
  });
}

export function useUpdateGoal() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Parameters<typeof goalsApi.update>[1] }) =>
      goalsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
      queryClient.invalidateQueries({ queryKey: ['goal'] });
      toast.success('Meta actualizada');
    },
    onError: () => {
      toast.error('Error al actualizar la meta');
    },
  });
}

export function useDeleteGoal() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: goalsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
      toast.success('Meta eliminada');
    },
    onError: () => {
      toast.error('Error al eliminar la meta');
    },
  });
}

export function useAddContribution() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ goalId, data }: { goalId: number; data: { amount: number; contribution_date: string; notes?: string } }) =>
      goalsApi.addContribution(goalId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
      queryClient.invalidateQueries({ queryKey: ['goal'] });
      toast.success('Contribución registrada');
    },
    onError: () => {
      toast.error('Error al registrar la contribución');
    },
  });
}
