import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, ArrowLeft } from 'lucide-react';
import { useDebt, useUpdateDebt, useDeleteDebt } from '@/hooks/useDebts';

const DEBT_TYPE_OPTIONS = [
  { value: 'credit_card', label: 'Tarjeta de Crédito' },
  { value: 'personal_loan', label: 'Préstamo Personal' },
  { value: 'mortgage', label: 'Hipoteca' },
  { value: 'auto_loan', label: 'Préstamo Automotriz' },
  { value: 'student_loan', label: 'Préstamo Estudiantil' },
  { value: 'other', label: 'Otro' },
];

const STATUS_OPTIONS = [
  { value: 'active', label: 'Activa' },
  { value: 'paid', label: 'Pagada' },
  { value: 'overdue', label: 'Vencida' },
];

interface DebtFormData {
  creditor_name: string;
  original_amount: string;
  remaining_amount: string;
  debt_type: string;
  interest_rate: string;
  minimum_payment?: string;
  monthly_payment?: string;
  due_day: string;
  status: string;
  notes: string;
}

export function EditDebtPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const debtId = parseInt(id || '0');
  
  const { data: debt, isLoading } = useDebt(debtId);
  const updateDebt = useUpdateDebt();
  const deleteDebt = useDeleteDebt();

  const { register, handleSubmit, reset, formState: { errors } } = useForm<DebtFormData>();

  useEffect(() => {
    if (debt) {
      reset({
        creditor_name: debt.creditor_name,
        original_amount: String(debt.original_amount),
        remaining_amount: String(debt.remaining_amount),
        debt_type: debt.debt_type,
        interest_rate: String(debt.interest_rate),
        minimum_payment: debt.minimum_payment ? String(debt.minimum_payment) : '',
        monthly_payment: debt.monthly_payment ? String(debt.monthly_payment) : '',
        due_day: String(debt.due_day),
        status: debt.status,
        notes: debt.notes || '',
      });
    }
  }, [debt, reset]);

  const onSubmit = (data: DebtFormData) => {
    updateDebt.mutate({
      id: debtId,
      data: {
        creditor_name: data.creditor_name,
        original_amount: parseFloat(data.original_amount),
        remaining_amount: parseFloat(data.remaining_amount),
        debt_type: data.debt_type as 'credit_card' | 'personal_loan' | 'mortgage' | 'auto_loan' | 'student_loan' | 'other',
        interest_rate: parseFloat(data.interest_rate) || 0,
        minimum_payment: data.minimum_payment ? parseFloat(data.minimum_payment) : undefined,
        monthly_payment: data.monthly_payment ? parseFloat(data.monthly_payment) : undefined,
        due_day: parseInt(data.due_day),
        status: data.status as 'active' | 'paid' | 'overdue',
        notes: data.notes,
      },
    }, {
      onSuccess: () => navigate('/debts'),
    });
  };

  const handleDelete = () => {
    if (confirm('¿Estás seguro de eliminar esta deuda? Esta acción no se puede deshacer.')) {
      deleteDebt.mutate(debtId, {
        onSuccess: () => navigate('/debts'),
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

  if (!debt) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Deuda no encontrada</p>
        <Button variant="link" onClick={() => navigate('/debts')}>
          Volver a deudas
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" onClick={() => navigate('/debts')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Volver
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Editar Deuda</CardTitle>
          <CardDescription>
            Modificá los datos de tu deuda
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Creditor Name */}
            <div className="space-y-2">
              <Label htmlFor="creditor_name">Nombre del acreedor</Label>
              <Input
                id="creditor_name"
                placeholder="Ej: Banco Patagonia, Tarjeta Visa"
                {...register('creditor_name', { required: 'El nombre es requerido' })}
              />
              {errors.creditor_name && (
                <p className="text-sm text-red-500">{errors.creditor_name.message}</p>
              )}
            </div>

            {/* Debt Type */}
            <div className="space-y-2">
              <Label htmlFor="debt_type">Tipo de deuda</Label>
              <select
                id="debt_type"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                {...register('debt_type')}
              >
                {DEBT_TYPE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Amounts */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="original_amount">Monto total (Q)</Label>
                <Input
                  id="original_amount"
                  type="number"
                  step="0.01"
                  min="0"
                  {...register('original_amount', { 
                    required: 'El monto es requerido',
                    min: { value: 0.01, message: 'El monto debe ser mayor a 0' }
                  })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="remaining_amount">Monto restante (Q)</Label>
                <Input
                  id="remaining_amount"
                  type="number"
                  step="0.01"
                  min="0"
                  {...register('remaining_amount', { 
                    required: 'El monto es requerido',
                    min: { value: 0, message: 'El monto no puede ser negativo' }
                  })}
                />
              </div>
            </div>

            {/* Interest Rate */}
            <div className="space-y-2">
              <Label htmlFor="interest_rate">Tasa de interés anual (TNA %)</Label>
              <Input
                id="interest_rate"
                type="number"
                step="0.01"
                min="0"
                {...register('interest_rate')}
              />
            </div>

            {/* Payment Fields */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="minimum_payment">Pago mínimo mensual (Q)</Label>
                <Input
                  id="minimum_payment"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  {...register('minimum_payment')}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="monthly_payment">Pago mensual pactado (Q)</Label>
                <Input
                  id="monthly_payment"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  {...register('monthly_payment')}
                />
              </div>
            </div>

            {/* Due Day & Status */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="due_day">Día de vencimiento (1-31)</Label>
                <Input
                  id="due_day"
                  type="number"
                  min="1"
                  max="31"
                  {...register('due_day', { 
                    required: 'El día de vencimiento es requerido',
                    min: { value: 1, message: 'Día inválido' },
                    max: { value: 31, message: 'Día inválido' }
                  })}
                />
                {errors.due_day && (
                  <p className="text-sm text-red-500">{errors.due_day.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">Estado</Label>
                <select
                  id="status"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  {...register('status')}
                >
                  {STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label htmlFor="notes">Notas</Label>
              <Textarea
                id="notes"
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
                disabled={updateDebt.isPending}
              >
                Eliminar Deuda
              </Button>
              <div className="flex-1" />
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/debts')}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={updateDebt.isPending}
              >
                {updateDebt.isPending ? (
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
