import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, Plus, Building, Car, TrendingUp, Bitcoin, Gem, Watch, Package, Edit, Trash2 } from 'lucide-react';
import { useAssets, useAssetSummary, useDeleteAsset } from '@/hooks/useAssets';

const ASSET_TYPE_ICONS: Record<string, React.ReactNode> = {
  property: <Building className="h-6 w-6" />,
  vehicle: <Car className="h-6 w-6" />,
  investment: <TrendingUp className="h-6 w-6" />,
  crypto: <Bitcoin className="h-6 w-6" />,
  gold: <Gem className="h-6 w-6" />,
  jewelry: <Watch className="h-6 w-6" />,
  collectible: <Package className="h-6 w-6" />,
  other: <Package className="h-6 w-6" />,
};

const ASSET_TYPE_LABELS: Record<string, string> = {
  property: 'Propiedad',
  vehicle: 'Vehículo',
  investment: 'Inversión',
  crypto: 'Criptomoneda',
  gold: 'Oro',
  jewelry: 'Joyas',
  collectible: 'Coleccionables',
  other: 'Otro',
};

const CURRENCY_SYMBOLS: Record<string, string> = {
  GTQ: 'Q',
  USD: '$',
  MXN: 'MXN$',
};

export function AssetsPage() {
  const navigate = useNavigate();
  const { data: assets, isLoading } = useAssets({ active: true });
  const { data: summary } = useAssetSummary();
  const deleteAsset = useDeleteAsset();

  const handleDelete = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('¿Estás seguro de eliminar este activo?')) {
      deleteAsset.mutate(id);
    }
  };

  const formatCurrency = (value: string | number | null | undefined, currency: string = 'GTQ') => {
    if (value === null || value === undefined || value === '') {
      return 'Q0.00';
    }
    // Convert any value to a proper JavaScript number
    let num: number;
    if (typeof value === 'number') {
      num = value;
    } else if (typeof value === 'string') {
      num = parseFloat(value);
    } else {
      // Handle objects like Decimal from Django
      num = parseFloat(String(value));
    }
    if (isNaN(num)) {
      return 'Q0.00';
    }
    const symbol = CURRENCY_SYMBOLS[currency] || 'Q';
    return `${symbol}${num.toLocaleString('es-AR', {
      minimumFractionDigits: 2,
    })}`;
  };

  const getAssetIcon = (type: string) => {
    return ASSET_TYPE_ICONS[type] || <Package className="h-6 w-6" />;
  };

  const totalValue = summary?.total_value 
    ? formatCurrency(summary.total_value)
    : 'Q0.00';

  const totalGainLoss = summary?.total_gain_loss 
    ? parseFloat(String(summary.total_gain_loss))
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Activos</h1>
          <p className="text-muted-foreground">
            {summary?.asset_count || 0} activos · Valor total: {totalValue}
          </p>
        </div>
        <Button onClick={() => navigate('/bienes/new')}>
          <Plus className="h-4 w-4 mr-2" />
          Nuevo Activo
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Valor Total</p>
                <p className="text-2xl font-bold text-primary">{totalValue}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-primary/50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Ganancia/Pérdida</p>
                <p className={`text-2xl font-bold ${totalGainLoss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {totalGainLoss >= 0 ? '+' : ''}{formatCurrency(summary?.total_gain_loss || 0)}
                </p>
              </div>
              {totalGainLoss >= 0 ? (
                <TrendingUp className="h-8 w-8 text-green-500/50" />
              ) : (
                <TrendingUp className="h-8 w-8 text-red-500/50 transform rotate-180" />
              )}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Costo Total</p>
                <p className="text-2xl font-bold">{summary ? formatCurrency(summary.total_purchase_value) : 'Q0.00'}</p>
              </div>
              <Building className="h-8 w-8 text-blue-500/50" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Assets List */}
      <Card>
        <CardHeader>
          <CardTitle>Mis Activos</CardTitle>
          <CardDescription>Registrá tus inversiones, propiedades y otros bienes</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : assets?.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Building className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>No tenés activos registrados</p>
              <Button
                variant="link"
                onClick={() => navigate('/bienes/new')}
              >
                Registrá tu primer activo
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {assets?.map((asset) => {
                const gainLoss = parseFloat(String(asset.value_change)) || 0;
                const gainLossPercent = parseFloat(String(asset.value_change_percentage)) || 0;
                return (
                  <Card
                    key={asset.id}
                    className="hover:shadow-md transition-shadow cursor-pointer"
                    onClick={() => navigate(`/bienes/${asset.id}`)}
                  >
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="p-3 rounded-full bg-primary/10">
                          {getAssetIcon(asset.asset_type)}
                        </div>
                        <span className="text-xs px-2 py-1 rounded-full bg-slate-700 text-slate-200">
                          {ASSET_TYPE_LABELS[asset.asset_type]}
                        </span>
                      </div>
                      <h3 className="font-semibold text-lg mb-1">{asset.name}</h3>
                      {asset.location && (
                        <p className="text-sm text-muted-foreground mb-3">{asset.location}</p>
                      )}
                      <div className="text-right mb-2">
                        <p className="text-2xl font-bold">
                          {formatCurrency(asset.current_value, asset.currency)}
                        </p>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-muted-foreground">Valor de compra:</span>
                        <span>{formatCurrency(asset.purchase_value, asset.currency)}</span>
                      </div>
                      <div className="flex justify-between items-center text-sm mt-1">
                        <span className="text-muted-foreground">Ganancia/Pérdida:</span>
                        <span className={gainLoss >= 0 ? 'text-green-600' : 'text-red-600'}>
                          {gainLoss >= 0 ? '+' : ''}{formatCurrency(asset.value_change, asset.currency)} ({Number(gainLossPercent).toFixed(1)}%)
                        </span>
                      </div>
                      
                      {/* Actions */}
                      <div className="flex gap-2 mt-4 pt-4 border-t">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/bienes/${asset.id}/edit`);
                          }}
                        >
                          <Edit className="h-4 w-4 mr-1" />
                          Editar
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => handleDelete(asset.id, e)}
                        >
                          <Trash2 className="h-4 w-4 mr-1 text-red-500" />
                          <span className="text-red-500">Eliminar</span>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
