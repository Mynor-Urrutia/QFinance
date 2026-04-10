import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, Plus, CreditCard, AlertCircle, CheckCircle2, Clock, Edit, Trash2 } from 'lucide-react';
import { useDebts, useDeleteDebt } from '@/hooks/useDebts';

export function DebtsPage() {
  const navigate = useNavigate();
  const { data: debts, isLoading } = useDebts();
  const deleteDebt = useDeleteDebt();

  const handleDelete = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('¿Estás seguro de eliminar esta deuda?')) {
      deleteDebt.mutate(id);
    }
  };

  const activeDebts = debts?.filter(d => d.status === 'active') || [];
  const paidDebts = debts?.filter(d => d.status === 'paid') || [];

  const totalRemaining = activeDebts.reduce((sum, d) => {
    if (d.debt_type === 'credit_card') {
      return sum + (d.calculated_total ?? 0);
    }
    return sum + parseFloat(String(d.remaining_amount));
  }, 0);

  const formatCurrency = (value: string | number | null | undefined) => {
    if (value === null || value === undefined || value === '') {
      return 'Q0';
    }
    const num = typeof value === 'number' 
      ? value 
      : parseFloat(String(value));
    if (isNaN(num)) {
      return 'Q0';
    }
    return num.toLocaleString('es-AR', {
      style: 'currency',
      currency: 'GTQ',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-amber-500/20 text-amber-400">
            <Clock className="h-3 w-3" />
            Activa
          </span>
        );
      case 'paid':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-500/20 text-green-400">
            <CheckCircle2 className="h-3 w-3" />
            Pagada
          </span>
        );
      case 'overdue':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-red-500/20 text-red-400">
            <AlertCircle className="h-3 w-3" />
            Vencida
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Deudas</h1>
          <p className="text-muted-foreground">
            {activeDebts.length} deudas activas · Total: {formatCurrency(totalRemaining)}
          </p>
        </div>
        <Button onClick={() => navigate('/debts/new')}>
          <Plus className="h-4 w-4 mr-2" />
          Nueva Deuda
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Deudas Activas</p>
                <p className="text-2xl font-bold text-amber-600">{activeDebts.length}</p>
              </div>
              <CreditCard className="h-8 w-8 text-amber-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Pendiente</p>
                <p className="text-2xl font-bold text-red-600">{formatCurrency(totalRemaining)}</p>
              </div>
              <AlertCircle className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Deudas Pagadas</p>
                <p className="text-2xl font-bold text-green-600">{paidDebts.length}</p>
              </div>
              <CheckCircle2 className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Active Debts */}
      <Card>
        <CardHeader>
          <CardTitle>Deudas Activas</CardTitle>
          <CardDescription>Seguimiento de tus préstamos y pagos pendientes</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : activeDebts.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <CreditCard className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>No tenés deudas registradas</p>
              <Button
                variant="link"
                onClick={() => navigate('/debts/new')}
              >
                Agregá tu primera deuda
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {activeDebts.map((debt) => (
                <div
                  key={debt.id}
                  className="border rounded-lg p-4 hover:bg-slate-800/50 transition-colors cursor-pointer"
                  onClick={() => navigate(`/debts/${debt.id}`)}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-amber-500/20 rounded-full">
                        <CreditCard className="h-5 w-5 text-amber-400" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{debt.creditor_name}</h3>
                        <p className="text-sm text-muted-foreground">
                          Vence el día {debt.due_day} de cada mes
                          {Number(debt.interest_rate) > 0 && ` · ${debt.interest_rate}% TNA`}
                        </p>
                      </div>
                    </div>
                    {getStatusBadge(debt.status)}
                  </div>

                  {/* Amount Display - Different for credit cards */}
                  {debt.debt_type === 'credit_card' && debt.calculated_total !== null ? (
                    <div className="mb-2">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-muted-foreground">Consumido</span>
                        <span className="font-medium text-red-600">
                          {formatCurrency(debt.calculated_total)}
                        </span>
                      </div>
                      <div className="flex justify-between text-xs text-muted-foreground mb-1">
                        <span>Disponible: {formatCurrency(parseFloat(String(debt.original_amount)) - debt.calculated_total)}</span>
                      </div>
                      {debt.original_amount && parseFloat(String(debt.original_amount)) > 0 && (
                        <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-red-500 transition-all"
                            style={{ width: `${Math.min((debt.calculated_total / parseFloat(String(debt.original_amount))) * 100, 100)}%` }}
                          />
                        </div>
                      )}
                      <p className="text-xs text-muted-foreground mt-1 text-right">
                        {debt.original_amount && parseFloat(String(debt.original_amount)) > 0 
                          ? `${Math.round((debt.calculated_total / parseFloat(String(debt.original_amount))) * 100)}% usado`
                          : 'Sin límite definido'}
                      </p>
                    </div>
                  ) : (
                    /* Progress Bar for regular debts */
                    <div className="mb-2">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-muted-foreground">
                          {formatCurrency(parseFloat(String(debt.original_amount)) - parseFloat(String(debt.remaining_amount)))} pagado
                        </span>
                        <span className="font-medium">
                          {formatCurrency(debt.remaining_amount)} restante
                        </span>
                      </div>
                      <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-green-500 transition-all"
                          style={{ width: `${debt.progress_percentage}%` }}
                        />
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 text-right">
                        {debt.progress_percentage}% pagado
                      </p>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2 mt-3 pt-3 border-t">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/debts/${debt.id}/edit`);
                      }}
                    >
                      <Edit className="h-4 w-4 mr-1" />
                      Editar
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => handleDelete(debt.id, e)}
                    >
                      <Trash2 className="h-4 w-4 mr-1 text-red-500" />
                      <span className="text-red-500">Eliminar</span>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Paid Debts */}
      {paidDebts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-green-600">Deudas Pagadas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {paidDebts.map((debt) => (
                <div
                  key={debt.id}
                  className="flex items-center justify-between p-3 border rounded-lg opacity-60"
                >
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="h-5 w-5 text-green-500" />
                    <div>
                      <p className="font-medium">{debt.creditor_name}</p>
                      <p className="text-sm text-muted-foreground">
                        Total: {formatCurrency(debt.original_amount)}
                      </p>
                    </div>
                  </div>
                  {getStatusBadge(debt.status)}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
