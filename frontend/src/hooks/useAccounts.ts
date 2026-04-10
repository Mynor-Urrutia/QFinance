import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { accountsApi } from '@/api/endpoints/accounts';
import toast from 'react-hot-toast';

export function useAccounts(params?: { type?: string; active?: boolean }) {
  return useQuery({
    queryKey: ['accounts', params],
    queryFn: () => accountsApi.getAll(params),
  });
}

export function useAccountSummary() {
  return useQuery({
    queryKey: ['accounts', 'summary'],
    queryFn: accountsApi.getSummary,
  });
}

export function useAccount(id: number) {
  return useQuery({
    queryKey: ['account', id],
    queryFn: () => accountsApi.getOne(id),
    enabled: !!id,
  });
}

export function useCreateAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: accountsApi.create,
    onSuccess: (account) => {
      queryClient.invalidateQueries({ queryKey: ['accounts'] });
      // If a CC account was created, remove debts cache entirely so the auto-created
      // debt appears immediately on next mount (invalidate alone can miss due to staleTime)
      if (account.type === 'credit_card') {
        queryClient.removeQueries({ queryKey: ['debts'] });
      }
      toast.success('Cuenta creada');
    },
    onError: () => {
      toast.error('Error al crear la cuenta');
    },
  });
}

export function useUpdateAccount() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Parameters<typeof accountsApi.update>[1] }) =>
      accountsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accounts'] });
      toast.success('Cuenta actualizada');
    },
    onError: () => {
      toast.error('Error al actualizar la cuenta');
    },
  });
}

export function useDeleteAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: accountsApi.delete,
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: ['accounts'] });
      queryClient.removeQueries({ queryKey: ['debts'] });
      toast.success('Cuenta eliminada');
    },
    onError: () => {
      toast.error('Error al eliminar la cuenta');
    },
  });
}

export function useAddAccountTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ accountId, data }: {
      accountId: number;
      data: Parameters<typeof accountsApi.addTransaction>[1];
    }) => accountsApi.addTransaction(accountId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accounts'] });
      toast.success('Transacción registrada');
    },
    onError: () => {
      toast.error('Error al registrar la transacción');
    },
  });
}

export function useTransferFunds() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ sourceAccountId, data }: {
      sourceAccountId: number;
      data: Parameters<typeof accountsApi.transfer>[1];
    }) => accountsApi.transfer(sourceAccountId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accounts'] });
      toast.success('Transferencia realizada');
    },
    onError: () => {
      toast.error('Error al realizar la transferencia');
    },
  });
}

export function usePayCard() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ accountId, data }: {
      accountId: number;
      data: Parameters<typeof accountsApi.payCard>[1];
    }) => accountsApi.payCard(accountId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accounts'] });
      queryClient.invalidateQueries({ queryKey: ['debts'] });
      toast.success('Pago registrado');
    },
    onError: () => {
      toast.error('Error al registrar el pago');
    },
  });
}
