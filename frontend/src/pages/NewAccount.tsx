import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';
import { useCreateAccount } from '@/hooks/useAccounts';

interface AccountFormData {
  name: string;
  type: 'checking' | 'savings' | 'cash' | 'credit_card' | 'investment' | 'other';
  currency: 'GTQ' | 'USD' | 'MXN';
  balance: string;
  credit_limit: string;
  institution: string;
  color: string;
}

const ACCOUNT_TYPES = [
  { value: 'checking', label: 'Cuenta Corriente' },
  { value: 'savings', label: 'Cuenta de Ahorro' },
  { value: 'cash', label: 'Efectivo' },
  { value: 'credit_card', label: 'Tarjeta de Crédito' },
  { value: 'investment', label: 'Inversión' },
  { value: 'other', label: 'Otro' },
];

const CURRENCIES = [
  { value: 'GTQ', label: 'Q - Quetzal (GTQ)' },
  { value: 'USD', label: '$ - Dólar (USD)' },
  { value: 'MXN', label: '$ - Peso Mexicano (MXN)' },
];

const COLORS = [
  '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16',
];

export function NewAccountPage() {
  const navigate = useNavigate();
  const createAccount = useCreateAccount();

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<AccountFormData>({
    defaultValues: {
      type: 'checking',
      currency: 'GTQ',
      color: '#3B82F6',
      credit_limit: '',
    },
  });

  const selectedType = watch('type');

  const selectedColor = watch('color');

  const onSubmit = (data: AccountFormData) => {
    const isCC = data.type === 'credit_card';
    createAccount.mutate({
      name: data.name,
      type: data.type,
      currency: data.currency,
      balance: isCC ? 0 : (parseFloat(data.balance) || 0),
      initial_balance: isCC ? 0 : (parseFloat(data.balance) || 0),
      credit_limit: isCC ? (parseFloat(data.credit_limit) || 0) : 0,
      institution: data.institution,
      color: data.color,
    }, {
      onSuccess: () => navigate('/accounts'),
    });
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Nueva Cuenta</CardTitle>
          <CardDescription>Creá una nueva cuenta para administrar tu dinero</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Name */}
            <div className="space-y-2">
              <Label htmlFor="name">Nombre de la cuenta</Label>
              <Input
                id="name"
                placeholder="Ej: Cuenta Bancaria G&T"
                {...register('name', { required: 'El nombre es requerido' })}
              />
              {errors.name && (
                <p className="text-sm text-red-500">{errors.name.message}</p>
              )}
            </div>

            {/* Type */}
            <div className="space-y-2">
              <Label htmlFor="type">Tipo de cuenta</Label>
              <select
                {...register('type')}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {ACCOUNT_TYPES.map(type => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Currency */}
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

            {/* Credit Limit (CC only) / Initial Balance */}
            {selectedType === 'credit_card' ? (
              <div className="space-y-2">
                <Label htmlFor="credit_limit">Límite de crédito</Label>
                <Input
                  id="credit_limit"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  {...register('credit_limit', { required: selectedType === 'credit_card' ? 'El límite es requerido' : false })}
                />
                {errors.credit_limit && (
                  <p className="text-sm text-red-500">{errors.credit_limit.message}</p>
                )}
                <p className="text-xs text-gray-500">El crédito disponible partirá de este monto</p>
              </div>
            ) : (
              <div className="space-y-2">
                <Label htmlFor="balance">Saldo inicial</Label>
                <Input
                  id="balance"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  {...register('balance')}
                />
              </div>
            )}

            {/* Institution */}
            <div className="space-y-2">
              <Label htmlFor="institution">Institución (opcional)</Label>
              <Input
                id="institution"
                placeholder="Ej: Banco Industrial"
                {...register('institution')}
              />
            </div>

            {/* Color */}
            <div className="space-y-2">
              <Label>Color</Label>
              <div className="flex gap-2 flex-wrap">
                {COLORS.map(color => (
                  <button
                    key={color}
                    type="button"
                    className={`w-8 h-8 rounded-full transition-transform ${
                      selectedColor === color ? 'ring-2 ring-offset-2 ring-primary scale-110' : ''
                    }`}
                    style={{ backgroundColor: color }}
                    onClick={() => setValue('color', color)}
                  />
                ))}
              </div>
            </div>

            {/* Submit */}
            <div className="flex gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/accounts')}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={createAccount.isPending}
              >
                {createAccount.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creando...
                  </>
                ) : (
                  'Crear Cuenta'
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
