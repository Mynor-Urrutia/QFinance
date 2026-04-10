import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { evaluationsApi } from '@/api/endpoints/evaluations';
import toast from 'react-hot-toast';

export function useEvaluatePurchase() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: evaluationsApi.evaluate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['evaluations'] });
      toast.success('Evaluación completada');
    },
    onError: () => {
      toast.error('Error al evaluar');
    },
  });
}

export function useEvaluationHistory() {
  return useQuery({
    queryKey: ['evaluations'],
    queryFn: evaluationsApi.getHistory,
  });
}

export function useEvaluation(id: number) {
  return useQuery({
    queryKey: ['evaluation', id],
    queryFn: () => evaluationsApi.getOne(id),
    enabled: !!id,
  });
}
