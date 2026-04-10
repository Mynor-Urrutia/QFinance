import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';
import { useCreateAsset } from '@/hooks/useAssets';

interface AssetFormData {
  name: string;
  asset_type: 'property' | 'vehicle' | 'investment' | 'crypto' | 'gold' | 'jewelry' | 'collectible' | 'other';
  description: string;
  purchase_value: string;
  current_value: string;
  currency: 'GTQ' | 'USD' | 'MXN';
  purchase_date: string;
  location: string;
  documentation: string;
}

const ASSET_TYPES = [
  { value: 'property', label: 'Propiedad' },
  { value: 'vehicle', label: 'Vehículo' },
  { value: 'investment', label: 'Inversión Financiera' },
  { value: 'crypto', label: 'Criptomoneda' },
  { value: 'gold', label: 'Oro/Metales Preciosos' },
  { value: 'jewelry', label: 'Joyas' },
  { value: 'collectible', label: 'Coleccionables' },
  { value: 'other', label: 'Otro' },
];

const CURRENCIES = [
  { value: 'GTQ', label: 'Q - Quetzal (GTQ)' },
  { value: 'USD', label: '$ - Dólar (USD)' },
  { value: 'MXN', label: '$ - Peso Mexicano (MXN)' },
];

export function NewAssetPage() {
  const navigate = useNavigate();
  const createAsset = useCreateAsset();

  const { register, handleSubmit, formState: { errors } } = useForm<AssetFormData>({
    defaultValues: {
      asset_type: 'investment',
      currency: 'GTQ',
      purchase_date: new Date().toISOString().split('T')[0],
    },
  });

  const onSubmit = (data: AssetFormData) => {
    createAsset.mutate({
      name: data.name,
      asset_type: data.asset_type,
      description: data.description,
      purchase_value: parseFloat(data.purchase_value),
      current_value: data.current_value ? parseFloat(data.current_value) : parseFloat(data.purchase_value),
      currency: data.currency,
      purchase_date: data.purchase_date,
      location: data.location,
      documentation: data.documentation,
    }, {
      onSuccess: () => navigate('/bienes'),
    });
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Nuevo Activo</CardTitle>
          <CardDescription>Registrá un bien o inversión para seguir su valor</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Name */}
            <div className="space-y-2">
              <Label htmlFor="name">Nombre del activo</Label>
              <Input
                id="name"
                placeholder="Ej: Casa en Ciudad Guatemala"
                {...register('name', { required: 'El nombre es requerido' })}
              />
              {errors.name && (
                <p className="text-sm text-red-500">{errors.name.message}</p>
              )}
            </div>

            {/* Type */}
            <div className="space-y-2">
              <Label htmlFor="asset_type">Tipo de activo</Label>
              <select
                {...register('asset_type')}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {ASSET_TYPES.map(type => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Purchase Value */}
            <div className="space-y-2">
              <Label htmlFor="purchase_value">Valor de compra (Q)</Label>
              <Input
                id="purchase_value"
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                {...register('purchase_value', { 
                  required: 'El valor de compra es requerido',
                  min: { value: 0.01, message: 'El valor debe ser mayor a 0' }
                })}
              />
              {errors.purchase_value && (
                <p className="text-sm text-red-500">{errors.purchase_value.message}</p>
              )}
            </div>

            {/* Current Value */}
            <div className="space-y-2">
              <Label htmlFor="current_value">Valor actual (Q)</Label>
              <Input
                id="current_value"
                type="number"
                step="0.01"
                min="0"
                placeholder="Igual al de compra si no cambió"
                {...register('current_value')}
              />
              <p className="text-xs text-gray-500">Dejá vacío si es igual al valor de compra</p>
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

            {/* Purchase Date */}
            <div className="space-y-2">
              <Label htmlFor="purchase_date">Fecha de adquisición</Label>
              <Input
                id="purchase_date"
                type="date"
                {...register('purchase_date')}
              />
            </div>

            {/* Location */}
            <div className="space-y-2">
              <Label htmlFor="location">Ubicación (opcional)</Label>
              <Input
                id="location"
                placeholder="Ej: Zona 14, Ciudad de Guatemala"
                {...register('location')}
              />
            </div>

            {/* Documentation */}
            <div className="space-y-2">
              <Label htmlFor="documentation">Documentación (opcional)</Label>
              <Input
                id="documentation"
                placeholder="Ej: Número de escritura, Placa, etc."
                {...register('documentation')}
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Descripción (opcional)</Label>
              <textarea
                id="description"
                rows={3}
                className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                placeholder="Detalles adicionales sobre el activo..."
                {...register('description')}
              />
            </div>

            {/* Submit */}
            <div className="flex gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/bienes')}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={createAsset.isPending}
              >
                {createAsset.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creando...
                  </>
                ) : (
                  'Crear Activo'
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
