import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, ArrowLeft } from 'lucide-react';
import { useFixedExpense, useUpdateFixedExpense, useDeleteFixedExpense } from '@/hooks/useFixedExpenses';

const CATEGORY_OPTIONS = [
  { value: 'electricity', label: 'Electricidad' },
  { value: 'water', label: 'Agua' },
  { value: 'gas', label: 'Gas' },
  { value: 'internet', label: 'Internet' },
  { value: 'phone', label: 'Teléfono' },
  { value: 'mobile', label: 'Celular' },
  { value: 'rent', label: 'Alquiler' },
  { value: 'insurance', label: 'Seguro' },
  { value: 'subscription', label: 'Suscripción' },
  { value: 'membership', label: 'Membresía' },
  { value: 'maintenance', label: 'Mantenimiento' },
  { value: 'property_tax', label: 'Impuesto Predial' },
  { value: 'condo_fee', label: 'Cuota Condominio' },
  { value: 'childcare', label: 'Cuidado de Niños' },
  { value: 'tuition', label: 'Matrícula Escolar' },
  { value: 'pension', label: 'Pensión' },
  { value: 'other', label: 'Otro' },
];

const FREQUENCY_OPTIONS = [
  { value: 'weekly', label: 'Semanal' },
  { value: 'biweekly', label: 'Quincenal' },
  { value: 'monthly', label: 'Mensual' },
  { value: 'quarterly', label: 'Trimestral' },
  { value: 'semiannual', label: 'Semestral' },
  { value: 'yearly', label: 'Anual' },
];

const CURRENCIES = [
  { value: 'GTQ', label: 'Q - Quetzal (GTQ)' },
  { value: 'USD', label: '$ - Dólar (USD)' },
  { value: 'MXN', label: '$ - Peso Mexicano (MXN)' },
];

interface FixedExpenseFormData {
  name: string;
  category: string;
  amount: string;
  currency: 'GTQ' | 'USD' | 'MXN';
  frequency: string;
  due_day: string;
  is_active: boolean;
  auto_pay: boolean;
  provider: string;
  account_number: string;
  notes: string;
}

export function EditFixedExpensePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const expenseId = parseInt(id || '0');
  
  const { data: expense, isLoading } = useFixedExpense(expenseId);
  const updateExpense = useUpdateFixedExpense();
  const deleteExpense = useDeleteFixedExpense();

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FixedExpenseFormData>();

  useEffect(() => {
    if (expense) {
      reset({
        name: expense.name,
        category: expense.category,
        amount: String(expense.amount),
        currency: expense.currency,
        frequency: expense.frequency,
        due_day: expense.due_day ? String(expense.due_day) : '',
        is_active: expense.is_active,
        auto_pay: expense.auto_pay,
        provider: expense.provider || '',
        account_number: expense.account_number || '',
        notes: expense.notes || '',
      });
    }
  }, [expense, reset]);

  const onSubmit = (data: FixedExpenseFormData) => {
    updateExpense.mutate({
      id: expenseId,
      data: {
        name: data.name,
        category: data.category,
        amount: parseFloat(data.amount),
        currency: data.currency,
        frequency: data.frequency as 'weekly' | 'biweekly' | 'monthly' | 'quarterly' | 'semiannual' | 'yearly',
        due_day: data.due_day ? parseInt(data.due_day) : null,
        is_active: data.is_active,
        auto_pay: data.auto_pay,
        provider: data.provider,
        account_number: data.account_number,
        notes: data.notes,
      },
    }, {
      onSuccess: () => navigate('/fixed-expenses'),
    });
  };

  const handleDelete = () => {
    if (confirm('¿Estás seguro de eliminar este gasto fijo? Esta acción no se puede deshacer.')) {
      deleteExpense.mutate(expenseId, {
        onSuccess: () => navigate('/fixed-expenses'),
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!expense) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Gasto fijo no encontrado</p>
        <Button variant="link" onClick={() => navigate('/fixed-expenses')}>
          Volver a gastos fijos
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" onClick={() => navigate('/fixed-expenses')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Volver
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Editar Gasto Fijo</CardTitle>
          <CardDescription>
            Modificá los datos de tu gasto fijo
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Name */}
            <div className="space-y-2">
              <Label htmlFor="name">Nombre del servicio</Label>
              <Input
                id="name"
                placeholder="Ej: Electricidad EEGSA"
                {...register('name', { required: 'El nombre es requerido' })}
              />
              {errors.name && (
                <p className="text-sm text-red-500">{errors.name.message}</p>
              )}
            </div>

            {/* Category */}
            <div className="space-y-2">
              <Label htmlFor="category">Categoría</Label>
              <select
                id="category"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                {...register('category')}
              >
                {CATEGORY_OPTIONS.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Amount & Currency */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="amount">Monto</Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  min="0"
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
                  id="currency"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  {...register('currency')}
                >
                  {CURRENCIES.map(curr => (
                    <option key={curr.value} value={curr.value}>
                      {curr.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Frequency & Due Day */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="frequency">Frecuencia</Label>
                <select
                  id="frequency"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  {...register('frequency')}
                >
                  {FREQUENCY_OPTIONS.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="due_day">Día de vencimiento (1-31)</Label>
                <Input
                  id="due_day"
                  type="number"
                  min="1"
                  max="31"
                  {...register('due_day')}
                />
              </div>
            </div>

            {/* Active & Auto-pay */}
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="is_active"
                  className="h-4 w-4 rounded border-gray-300"
                  {...register('is_active')}
                />
                <Label htmlFor="is_active" className="cursor-pointer">
                  Gasto activo
                </Label>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="auto_pay"
                  className="h-4 w-4 rounded border-gray-300"
                  {...register('auto_pay')}
                />
                <Label htmlFor="auto_pay" className="cursor-pointer">
                  Pago automático
                </Label>
              </div>
            </div>

            {/* Provider */}
            <div className="space-y-2">
              <Label htmlFor="provider">Proveedor</Label>
              <Input
                id="provider"
                placeholder="Ej: EEGSA, Claro, Tigo"
                {...register('provider')}
              />
            </div>

            {/* Account Number */}
            <div className="space-y-2">
              <Label htmlFor="account_number">Número de cuenta/contrato</Label>
              <Input
                id="account_number"
                placeholder="Ej: 123456789"
                {...register('account_number')}
              />
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label htmlFor="notes">Notas</Label>
              <textarea
                id="notes"
                rows={3}
                className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                placeholder="Detalles adicionales..."
                {...register('notes')}
              />
            </div>

            {/* Actions */}
            <div className="flex gap-4 pt-4 border-t">
              <Button
                type="button"
                variant="destructive"
                onClick={handleDelete}
                disabled={updateExpense.isPending}
              >
                Eliminar
              </Button>
              <div className="flex-1" />
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/fixed-expenses')}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={updateExpense.isPending}
              >
                {updateExpense.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Guardando...
                  </>
                ) : (
                  'Guardar Cambios'
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
