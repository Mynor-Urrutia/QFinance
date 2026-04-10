import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, ArrowLeft } from 'lucide-react';
import { useCreateDebt } from '@/hooks/useDebts';

const DEBT_TYPE_OPTIONS = [
  { value: 'personal_loan', label: 'Préstamo Personal' },
  { value: 'mortgage', label: 'Hipoteca' },
  { value: 'auto_loan', label: 'Préstamo Automotriz' },
  { value: 'student_loan', label: 'Préstamo Estudiantil' },
  { value: 'other', label: 'Otro' },
];

interface DebtFormData {
  creditor_name: string;
  original_amount: string;
  remaining_amount?: string;
  debt_type: string;
  interest_rate: string;
  minimum_payment?: string;
  monthly_payment?: string;
  due_day: string;
  notes: string;
}

export function NewDebtPage() {
  const navigate = useNavigate();
  const createDebt = useCreateDebt();

  const { register, handleSubmit, formState: { errors } } = useForm<DebtFormData>({
    defaultValues: {
      debt_type: 'personal_loan',
      interest_rate: '0',
      due_day: '1',
    },
  });

  const onSubmit = (data: DebtFormData) => {
    createDebt.mutate({
      creditor_name: data.creditor_name,
      original_amount: parseFloat(data.original_amount),
      remaining_amount: data.remaining_amount 
        ? parseFloat(data.remaining_amount) 
        : parseFloat(data.original_amount),
      debt_type: data.debt_type as 'credit_card' | 'personal_loan' | 'mortgage' | 'auto_loan' | 'student_loan' | 'other',
      interest_rate: parseFloat(data.interest_rate) || 0,
      minimum_payment: data.minimum_payment ? parseFloat(data.minimum_payment) : undefined,
      monthly_payment: data.monthly_payment ? parseFloat(data.monthly_payment) : undefined,
      due_day: parseInt(data.due_day),
      notes: data.notes,
    }, {
      onSuccess: () => navigate('/debts'),
    });
  };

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
          <CardTitle>Nueva Deuda</CardTitle>
          <CardDescription>
            Registrá un préstamo o deuda para hacer seguimiento de los pagos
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

            {/* Original Amount */}
            <div className="space-y-2">
              <Label htmlFor="original_amount">Monto total de la deuda (Q)</Label>
              <Input
                id="original_amount"
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                {...register('original_amount', { 
                  required: 'El monto es requerido',
                  min: { value: 0.01, message: 'El monto debe ser mayor a 0' }
                })}
              />
              {errors.original_amount && (
                <p className="text-sm text-red-500">{errors.original_amount.message}</p>
              )}
            </div>

            {/* Remaining Amount */}
            <div className="space-y-2">
              <Label htmlFor="remaining_amount">
                Monto restante (si ya pagaste algo)
              </Label>
              <Input
                id="remaining_amount"
                type="number"
                step="0.01"
                min="0"
                placeholder="Dejá vacío si es el total"
                {...register('remaining_amount')}
              />
              <p className="text-sm text-gray-500">
                Si ya hiciste pagos, indicá el monto que falta. Si está vacío, se usa el monto total.
              </p>
            </div>

            {/* Debt Type */}
            <div className="space-y-2">
              <Label htmlFor="debt_type">Tipo de deuda</Label>
              <select
                id="debt_type"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                {...register('debt_type')}
              >
                {DEBT_TYPE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Interest Rate */}
            <div className="space-y-2">
              <Label htmlFor="interest_rate">Tasa de interés anual (TNA %)</Label>
              <Input
                id="interest_rate"
                type="number"
                step="0.01"
                min="0"
                placeholder="0"
                {...register('interest_rate')}
              />
              <p className="text-sm text-gray-500">
                Opcional. Dejá en 0 si no tiene intereses.
              </p>
            </div>

            {/* Payment Fields */}
            <div className="grid grid-cols-2 gap-4">
              {/* Minimum Payment */}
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
                <p className="text-sm text-gray-500">
                  Opcional.
                </p>
              </div>

              {/* Monthly Payment */}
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
                <p className="text-sm text-gray-500">
                  Opcional.
                </p>
              </div>
            </div>

            {/* Due Day */}
            <div className="space-y-2">
              <Label htmlFor="due_day">Día de vencimiento (1-31)</Label>
              <Input
                id="due_day"
                type="number"
                min="1"
                max="31"
                placeholder="1"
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

            {/* Notes */}
            <div className="space-y-2">
              <Label htmlFor="notes">Notas (opcional)</Label>
              <Textarea
                id="notes"
                placeholder="Ej: Cuota 12 de 24, Próximo vencimiento 15/03"
                {...register('notes')}
              />
            </div>

            {/* Submit */}
            <div className="flex gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/debts')}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={createDebt.isPending}
              >
                {createDebt.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Guardando...
                  </>
                ) : (
                  'Crear Deuda'
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
