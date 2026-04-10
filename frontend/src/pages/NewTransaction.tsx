import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Wallet } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useCategories, useCreateTransaction } from '@/hooks/useTransactions';
import { useAccounts } from '@/hooks/useAccounts';

interface TransactionFormData {
  type: 'income' | 'expense';
  amount: string;
  currency: 'GTQ' | 'USD' | 'MXN';
  account: number | '';
  category: number;
  description: string;
  date: string;
  tags: string;
}

const CURRENCIES = [
  { value: 'GTQ', label: 'Q - Quetzal (GTQ)' },
  { value: 'USD', label: '$ - Dólar (USD)' },
  { value: 'MXN', label: '$ - Peso Mexicano (MXN)' },
];

export function NewTransactionPage() {
  const navigate = useNavigate();
  const { data: categories, isLoading: categoriesLoading } = useCategories();
  const { data: accounts, isLoading: accountsLoading } = useAccounts({ active: true });
  const createTransaction = useCreateTransaction();

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<TransactionFormData>({
    defaultValues: {
      type: 'expense',
      currency: 'GTQ',
      date: new Date().toISOString().split('T')[0],
      account: '',
    },
  });

  const type = watch('type');
  const amount = watch('amount');
  const selectedAccountId = watch('account');
  const currency = watch('currency');

  const filteredCategories = categories?.filter(c => c.type === type) || [];

  // Filter accounts by currency
  const filteredAccounts = accounts?.filter(a => a.currency === currency) || [];

  // Check if selected account has sufficient balance for expenses
  const selectedAccount = accounts?.find(a => a.id === selectedAccountId);
  const amountNum = parseFloat(amount || '0');
  const hasInsufficientBalance = 
    type === 'expense' && 
    selectedAccount && 
    parseFloat(selectedAccount.balance) < amountNum;

  const onSubmit = (data: TransactionFormData) => {
    if (hasInsufficientBalance) return;
    
    createTransaction.mutate({
      type: data.type,
      amount: parseFloat(data.amount),
      currency: data.currency,
      category: data.category,
      account: data.account ? data.account : undefined,
      description: data.description,
      date: data.date,
      tags: data.tags ? data.tags.split(',').map(t => t.trim()) : [],
    }, {
      onSuccess: () => navigate('/transactions'),
    });
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Nueva Transacción</CardTitle>
          <CardDescription>Registrá un ingreso o gasto yAsocialo a una cuenta</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Type selector */}
            <div className="space-y-2">
              <Label>Tipo de transacción</Label>
              <div className="flex gap-4">
                <Button
                  type="button"
                  variant={type === 'expense' ? 'default' : 'outline'}
                  className={`flex-1 ${type === 'expense' ? 'bg-red-600 hover:bg-red-700' : ''}`}
                  onClick={() => setValue('type', 'expense')}
                >
                  Gasto
                </Button>
                <Button
                  type="button"
                  variant={type === 'income' ? 'default' : 'outline'}
                  className={`flex-1 ${type === 'income' ? 'bg-green-600 hover:bg-green-700' : ''}`}
                  onClick={() => setValue('type', 'income')}
                >
                  Ingreso
                </Button>
              </div>
            </div>

            {/* Account selector - PRIORITY FIELD */}
            <div className="space-y-2">
              <Label htmlFor="account">
                <Wallet className="inline h-4 w-4 mr-1" />
                Cuenta *
              </Label>
              {accountsLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <select
                    {...register('account', { required: 'Selecciona una cuenta' })}
                    className="flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="">Seleccionar cuenta...</option>
                    {filteredAccounts.map(acc => (
                      <option key={acc.id} value={acc.id}>
                        {acc.name} ({acc.type_display}) - {acc.currency} {parseFloat(acc.balance).toFixed(2)}
                      </option>
                    ))}
                  </select>
                  {selectedAccount && (
                    <div className={`text-sm p-2 rounded-md ${type === 'expense' ? 'bg-red-500/10' : 'bg-green-500/10'}`}>
                      {type === 'expense' ? (
                        hasInsufficientBalance ? (
                          <span className="text-red-600 font-medium">
                            ⚠️ Saldo insuficiente. Máximo disponible: {selectedAccount.currency} {parseFloat(selectedAccount.balance).toFixed(2)}
                          </span>
                        ) : (
                          <span className="text-gray-600">
                            💳 Pagarás con: {selectedAccount.name}. Saldo disponible: {selectedAccount.currency} {parseFloat(selectedAccount.balance).toFixed(2)}
                          </span>
                        )
                      ) : (
                        <span className="text-gray-600">
                          💰 Recibirás en: {selectedAccount.name}. Saldo actual: {selectedAccount.currency} {parseFloat(selectedAccount.balance).toFixed(2)}
                        </span>
                      )}
                    </div>
                  )}
                </>
              )}
              {errors.account && (
                <p className="text-sm text-red-500">{errors.account.message}</p>
              )}
            </div>

            {/* Amount */}
            <div className="space-y-2">
              <Label htmlFor="amount">Monto *</Label>
              <div className="flex gap-2">
                <select
                  {...register('currency')}
                  className="flex h-11 w-32 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {CURRENCIES.map(curr => (
                    <option key={curr.value} value={curr.value}>
                      {curr.label}
                    </option>
                  ))}
                </select>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  {...register('amount', { required: 'El monto es requerido' })}
                  className="text-lg font-semibold flex-1"
                />
              </div>
              {errors.amount && (
                <p className="text-sm text-red-500">{errors.amount.message}</p>
              )}
            </div>

            {/* Category */}
            <div className="space-y-2">
              <Label htmlFor="category">Categoría *</Label>
              {categoriesLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <select
                  {...register('category', { required: 'La categoría es requerida' })}
                  className="flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="">Seleccionar categoría</option>
                  {filteredCategories.map(cat => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              )}
              {errors.category && (
                <p className="text-sm text-red-500">{errors.category.message}</p>
              )}
            </div>

            {/* Date */}
            <div className="space-y-2">
              <Label htmlFor="date">Fecha *</Label>
              <Input
                id="date"
                type="date"
                {...register('date', { required: 'La fecha es requerida' })}
              />
              {errors.date && (
                <p className="text-sm text-red-500">{errors.date.message}</p>
              )}
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Descripción (opcional)</Label>
              <Input
                id="description"
                placeholder="Ej: Pago de teléfono Claro"
                {...register('description')}
              />
            </div>

            {/* Tags */}
            <div className="space-y-2">
              <Label htmlFor="tags">Tags (opcional, separados por coma)</Label>
              <Input
                id="tags"
                placeholder="Ej: servicios, teléfono"
                {...register('tags')}
              />
            </div>

            {/* Submit */}
            <div className="flex gap-4 pt-4 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/transactions')}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={createTransaction.isPending || hasInsufficientBalance}
                className={type === 'income' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}
              >
                {createTransaction.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Guardando...
                  </>
                ) : (
                  hasInsufficientBalance 
                    ? 'Saldo insuficiente' 
                    : type === 'expense' 
                      ? 'Registrar Gasto' 
                      : 'Registrar Ingreso'
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
