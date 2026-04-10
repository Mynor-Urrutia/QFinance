import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, ArrowLeft, Wallet } from 'lucide-react';
import { useTransaction, useUpdateTransaction, useCategories } from '@/hooks/useTransactions';
import { useAccounts } from '@/hooks/useAccounts';

interface TransactionFormData {
  type: 'income' | 'expense';
  amount: string;
  currency: 'GTQ' | 'USD' | 'MXN';
  account: number | '';
  category: number | '';
  description: string;
  date: string;
  tags: string;
}

const CURRENCIES = [
  { value: 'GTQ', label: 'Q - Quetzal (GTQ)' },
  { value: 'USD', label: '$ - Dólar (USD)' },
  { value: 'MXN', label: '$ - Peso Mexicano (MXN)' },
];

export function EditTransactionPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const transactionId = parseInt(id || '0');
  
  const { data: transaction, isLoading } = useTransaction(transactionId);
  const { data: categories } = useCategories();
  const { data: accounts } = useAccounts({ active: true });
  const updateTransaction = useUpdateTransaction();

  const [initialLoad, setInitialLoad] = useState(false);

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<TransactionFormData>({
    defaultValues: {
      type: 'expense',
      account: '',
      category: '',
    },
  });

  const type = watch('type');
  const amount = watch('amount');
  const selectedAccountId = watch('account');
  const currency = watch('currency');

  // Load transaction data
  useEffect(() => {
    if (transaction && !initialLoad) {
      reset({
        type: transaction.type,
        amount: String(transaction.amount),
        currency: transaction.currency,
        account: transaction.account || '',
        category: transaction.category || '',
        description: transaction.description || '',
        date: transaction.date,
        tags: transaction.tags?.join(', ') || '',
      });
      setInitialLoad(true);
    }
  }, [transaction, reset, initialLoad]);

  // Filter accounts by currency
  const filteredAccounts = accounts?.filter(a => a.currency === (currency || transaction?.currency)) || [];
  
  // Categories - show all for the current type, plus the current category if it was different type
  const currentCategoryId = transaction?.category;
  const filteredCategories = categories?.filter(c => 
    c.type === type || c.id === currentCategoryId
  ) || [];

  // Check if selected account has sufficient balance for expenses
  const selectedAccount = accounts?.find(a => a.id === selectedAccountId);
  const amountNum = parseFloat(amount || '0');
  const hasInsufficientBalance = 
    type === 'expense' && 
    selectedAccount && 
    parseFloat(selectedAccount.balance) < amountNum;

  const onSubmit = (data: TransactionFormData) => {
    if (hasInsufficientBalance) return;
    
    const categoryId = typeof data.category === 'string' ? parseInt(data.category) : data.category;
    const accountId = data.account ? parseInt(String(data.account)) : undefined;
    
    updateTransaction.mutate({
      id: transactionId,
      data: {
        type: data.type,
        amount: parseFloat(data.amount),
        currency: data.currency,
        category: categoryId,
        account: accountId,
        description: data.description,
        date: data.date,
        tags: data.tags ? data.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      },
    }, {
      onSuccess: () => navigate('/transactions'),
    });
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!transaction) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Transacción no encontrada</p>
        <Button variant="link" onClick={() => navigate('/transactions')}>
          Volver a transacciones
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" onClick={() => navigate('/transactions')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Volver
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Editar Transacción</CardTitle>
          <CardDescription>
            Modificá los datos de tu transacción
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Type */}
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

            {/* Account selector - REQUIRED */}
            <div className="space-y-2">
              <Label htmlFor="account">
                <Wallet className="inline h-4 w-4 mr-1" />
                Cuenta *
              </Label>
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
                        💳 Pagando con: {selectedAccount.name}
                      </span>
                    )
                  ) : (
                    <span className="text-gray-600">
                      💰 Recibiendo en: {selectedAccount.name}
                    </span>
                  )}
                </div>
              )}
              {errors.account && (
                <p className="text-sm text-red-500">{errors.account.message}</p>
              )}
            </div>

            {/* Amount & Currency */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="amount">Monto *</Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  {...register('amount', { 
                    required: 'El monto es requerido',
                    min: { value: 0.01, message: 'El monto debe ser mayor a 0' }
                  })}
                />
                {errors.amount && (
                  <p className="text-sm text-red-500">{errors.amount.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="currency">Moneda</Label>
                <select
                  {...register('currency')}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {CURRENCIES.map(curr => (
                    <option key={curr.value} value={curr.value}>
                      {curr.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Category - shows current category even if type changed */}
            <div className="space-y-2">
              <Label htmlFor="category">Categoría *</Label>
              <select
                {...register('category', { required: 'La categoría es requerida' })}
                className="flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="">Seleccionar categoría</option>
                {filteredCategories.map(cat => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name} {cat.id === currentCategoryId ? '(actual)' : ''}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="text-sm text-red-500">{errors.category.message}</p>
              )}
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Descripción</Label>
              <Input
                id="description"
                placeholder="Ej: Compra en supermercado"
                {...register('description')}
              />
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

            {/* Tags */}
            <div className="space-y-2">
              <Label htmlFor="tags">Etiquetas (opcional)</Label>
              <Input
                id="tags"
                placeholder="Ej: supermercado, comida (separadas por coma)"
                {...register('tags')}
              />
            </div>

            {/* Actions */}
            <div className="flex gap-4 pt-4 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/transactions')}
              >
                Cancelar
              </Button>
              <div className="flex-1" />
              <Button
                type="submit"
                disabled={updateTransaction.isPending || hasInsufficientBalance}
                className={type === 'income' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}
              >
                {updateTransaction.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Guardando...
                  </>
                ) : (
                  hasInsufficientBalance ? 'Saldo insuficiente' : 'Guardar Cambios'
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
