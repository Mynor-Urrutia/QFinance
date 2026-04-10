import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, ArrowLeft } from 'lucide-react';
import { useAccount, useUpdateAccount, useDeleteAccount } from '@/hooks/useAccounts';

interface AccountFormData {
  name: string;
  type: 'checking' | 'savings' | 'cash' | 'credit_card' | 'investment' | 'other';
  currency: 'GTQ' | 'USD' | 'MXN';
  balance: string;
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

export function EditAccountPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const accountId = parseInt(id || '0');
  
  const { data: account, isLoading } = useAccount(accountId);
  const updateAccount = useUpdateAccount();
  const deleteAccount = useDeleteAccount();

  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm<AccountFormData>();

  const selectedColor = watch('color');

  useEffect(() => {
    if (account) {
      reset({
        name: account.name,
        type: account.type,
        currency: account.currency,
        balance: String(account.balance),
        institution: account.institution || '',
        color: account.color,
      });
    }
  }, [account, reset]);

  const onSubmit = (data: AccountFormData) => {
    updateAccount.mutate({
      id: accountId,
      data: {
        name: data.name,
        type: data.type,
        currency: data.currency,
        balance: parseFloat(data.balance) || 0,
        institution: data.institution,
        color: data.color,
      },
    }, {
      onSuccess: () => navigate('/accounts'),
    });
  };

  const handleDelete = () => {
    if (confirm('¿Estás seguro de eliminar esta cuenta? Esta acción no se puede deshacer.')) {
      deleteAccount.mutate(accountId, {
        onSuccess: () => navigate('/accounts'),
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

  if (!account) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Cuenta no encontrada</p>
        <Button variant="link" onClick={() => navigate('/accounts')}>
          Volver a cuentas
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" onClick={() => navigate('/accounts')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Volver
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Editar Cuenta</CardTitle>
          <CardDescription>
            Modificá los datos de tu cuenta
          </CardDescription>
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

            {/* Balance */}
            <div className="space-y-2">
              <Label htmlFor="balance">Saldo actual (Q)</Label>
              <Input
                id="balance"
                type="number"
                step="0.01"
                placeholder="0.00"
                {...register('balance')}
              />
            </div>

            {/* Institution */}
            <div className="space-y-2">
              <Label htmlFor="institution">Institución</Label>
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

            {/* Actions */}
            <div className="flex gap-4 pt-4 border-t">
              <Button
                type="button"
                variant="destructive"
                onClick={handleDelete}
                disabled={updateAccount.isPending}
              >
                Eliminar Cuenta
              </Button>
              <div className="flex-1" />
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/accounts')}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={updateAccount.isPending}
              >
                {updateAccount.isPending ? (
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
