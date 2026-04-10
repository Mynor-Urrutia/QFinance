import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, ArrowLeft } from 'lucide-react';
import { useAsset, useUpdateAsset, useDeleteAsset } from '@/hooks/useAssets';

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

export function EditAssetPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const assetId = parseInt(id || '0');
  
  const { data: asset, isLoading } = useAsset(assetId);
  const updateAsset = useUpdateAsset();
  const deleteAsset = useDeleteAsset();

  const { register, handleSubmit, reset, formState: { errors } } = useForm<AssetFormData>();

  useEffect(() => {
    if (asset) {
      reset({
        name: asset.name,
        asset_type: asset.asset_type,
        description: asset.description || '',
        purchase_value: String(asset.purchase_value),
        current_value: String(asset.current_value),
        currency: asset.currency,
        purchase_date: asset.purchase_date || '',
        location: asset.location || '',
        documentation: asset.documentation || '',
      });
    }
  }, [asset, reset]);

  const onSubmit = (data: AssetFormData) => {
    updateAsset.mutate({
      id: assetId,
      data: {
        name: data.name,
        asset_type: data.asset_type,
        description: data.description,
        purchase_value: parseFloat(data.purchase_value),
        current_value: parseFloat(data.current_value),
        currency: data.currency,
        purchase_date: data.purchase_date || undefined,
        location: data.location,
        documentation: data.documentation,
      },
    }, {
      onSuccess: () => navigate('/bienes'),
    });
  };

  const handleDelete = () => {
    if (confirm('¿Estás seguro de eliminar este activo? Esta acción no se puede deshacer.')) {
      deleteAsset.mutate(assetId, {
        onSuccess: () => navigate('/bienes'),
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

  if (!asset) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Activo no encontrado</p>
        <Button variant="link" onClick={() => navigate('/bienes')}>
          Volver a activos
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" onClick={() => navigate('/bienes')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Volver
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Editar Activo</CardTitle>
          <CardDescription>
            Modificá los datos de tu activo
          </CardDescription>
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
                {...register('current_value', { 
                  required: 'El valor actual es requerido',
                  min: { value: 0, message: 'El valor no puede ser negativo' }
                })}
              />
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
              <Label htmlFor="location">Ubicación</Label>
              <Input
                id="location"
                placeholder="Ej: Zona 14, Ciudad de Guatemala"
                {...register('location')}
              />
            </div>

            {/* Documentation */}
            <div className="space-y-2">
              <Label htmlFor="documentation">Documentación</Label>
              <Input
                id="documentation"
                placeholder="Ej: Número de escritura, Placa, etc."
                {...register('documentation')}
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Descripción</Label>
              <textarea
                id="description"
                rows={3}
                className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                placeholder="Detalles adicionales sobre el activo..."
                {...register('description')}
              />
            </div>

            {/* Actions */}
            <div className="flex gap-4 pt-4 border-t">
              <Button
                type="button"
                variant="destructive"
                onClick={handleDelete}
                disabled={updateAsset.isPending}
              >
                Eliminar Activo
              </Button>
              <div className="flex-1" />
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/bienes')}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={updateAsset.isPending}
              >
                {updateAsset.isPending ? (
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
