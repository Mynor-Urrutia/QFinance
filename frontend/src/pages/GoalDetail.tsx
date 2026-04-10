import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, ArrowLeft, Plus, TrendingUp, Calendar } from 'lucide-react';
import { useGoal, useAddContribution } from '@/hooks/useGoals';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const CATEGORY_LABELS: Record<string, string> = {
  emergency: 'Emergencia',
  vacations: 'Vacaciones',
  purchase: 'Compra Grande',
  retirement: 'Jubilación',
  investment: 'Inversión',
  other: 'Otro',
};

const CATEGORY_COLORS: Record<string, string> = {
  emergency: 'bg-blue-500/20 text-blue-400',
  vacations: 'bg-yellow-500/20 text-yellow-400',
  purchase: 'bg-purple-500/20 text-purple-400',
  retirement: 'bg-green-500/20 text-green-400',
  investment: 'bg-emerald-500/20 text-emerald-400',
  other: 'bg-slate-700 text-muted-foreground',
};

export function GoalDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: goal, isLoading } = useGoal(Number(id));
  const addContribution = useAddContribution();

  const [showForm, setShowForm] = useState(false);
  const [contributionData, setContributionData] = useState({
    amount: '',
    contribution_date: new Date().toISOString().split('T')[0],
    notes: '',
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!goal) {
    return (
      <div className="text-center py-8">
        <p>Meta no encontrada</p>
        <Button variant="link" onClick={() => navigate('/goals')}>
          Volver a metas
        </Button>
      </div>
    );
  }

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
    return `Q${num.toLocaleString('es-AR', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    })}`;
  };

  const handleAddContribution = () => {
    addContribution.mutate({
      goalId: goal.id,
      data: {
        amount: parseFloat(contributionData.amount),
        contribution_date: contributionData.contribution_date,
        notes: contributionData.notes,
      },
    }, {
      onSuccess: () => {
        setShowForm(false);
        setContributionData({ amount: '', contribution_date: new Date().toISOString().split('T')[0], notes: '' });
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/goals')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Volver
        </Button>
      </div>

      {/* Goal Info */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-2xl">{goal.name}</CardTitle>
                <CardDescription className="flex items-center gap-2 mt-2">
                  <span className={`px-2 py-1 rounded-full text-xs ${CATEGORY_COLORS[goal.category]}`}>
                    {CATEGORY_LABELS[goal.category]}
                  </span>
                  {goal.status === 'completed' && (
                    <span className="text-green-600 text-xs font-medium">Completada</span>
                  )}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Amounts */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-green-500/10 rounded-lg">
                <p className="text-sm text-muted-foreground">Ahorrado</p>
                <p className="text-2xl font-bold text-green-400">
                  {formatCurrency(goal.current_amount)}
                </p>
              </div>
              <div className="p-4 bg-primary/10 rounded-lg">
                <p className="text-sm text-muted-foreground">Meta</p>
                <p className="text-2xl font-bold text-primary">
                  {formatCurrency(goal.target_amount)}
                </p>
              </div>
            </div>

            {/* Progress */}
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-muted-foreground">Progreso</span>
                <span className="font-medium">{Number(goal.progress_percentage).toFixed(1)}%</span>
              </div>
              <div className="h-4 bg-slate-700 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all ${
                    goal.status === 'completed' ? 'bg-green-500' : 'bg-primary'
                  }`}
                  style={{ width: `${Math.min(Number(goal.progress_percentage), 100)}%` }}
                />
              </div>
            </div>

            {/* Remaining */}
            <div className="p-4 bg-amber-500/10 rounded-lg">
              <p className="text-sm text-muted-foreground">Falta para alcanzar la meta</p>
              <p className="text-xl font-bold text-amber-400">
                {formatCurrency(goal.remaining_amount)}
              </p>
            </div>

            {/* Details */}
            {goal.deadline && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4" />
                <span>
                  Fecha límite: {format(new Date(goal.deadline), "d 'de' MMMM 'de' yyyy", { locale: es })}
                </span>
                {goal.days_remaining !== null && (
                  <span className="text-amber-600 font-medium">
                    ({goal.days_remaining} días restantes)
                  </span>
                )}
              </div>
            )}

            {goal.notes && (
              <div>
                <p className="text-sm text-muted-foreground mb-1">Notas</p>
                <p className="text-sm bg-slate-800/50 p-3 rounded">{goal.notes}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Contributions */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Contribuciones</CardTitle>
              <CardDescription>
                {goal.contributions.length} contribuciones registradas
              </CardDescription>
            </div>
            {goal.status === 'active' && (
              <Button onClick={() => setShowForm(!showForm)}>
                <Plus className="h-4 w-4 mr-2" />
                Agregar
              </Button>
            )}
          </CardHeader>
          <CardContent>
            {/* Add Contribution Form */}
            {showForm && (
              <div className="mb-6 p-4 border rounded-lg bg-slate-800/50">
                <h4 className="font-semibold mb-4">Agregar Contribución</h4>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="contrib_amount">Monto</Label>
                    <Input
                      id="contrib_amount"
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={contributionData.amount}
                      onChange={(e) => setContributionData({ ...contributionData, amount: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="contrib_date">Fecha</Label>
                    <Input
                      id="contrib_date"
                      type="date"
                      value={contributionData.contribution_date}
                      onChange={(e) => setContributionData({ ...contributionData, contribution_date: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="contrib_notes">Notas (opcional)</Label>
                    <Input
                      id="contrib_notes"
                      placeholder="Ej: Ahorro de febrero"
                      value={contributionData.notes}
                      onChange={(e) => setContributionData({ ...contributionData, notes: e.target.value })}
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={() => setShowForm(false)}>
                      Cancelar
                    </Button>
                    <Button
                      onClick={handleAddContribution}
                      disabled={!contributionData.amount || addContribution.isPending}
                    >
                      {addContribution.isPending ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Guardando...
                        </>
                      ) : (
                        'Agregar'
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Contributions List */}
            {goal.contributions.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <TrendingUp className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>No hay contribuciones registradas</p>
              </div>
            ) : (
              <div className="space-y-3">
                {goal.contributions.map((contrib) => (
                  <div
                    key={contrib.id}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-green-500/20 rounded-full">
                        <TrendingUp className="h-4 w-4 text-green-400" />
                      </div>
                      <div>
                        <p className="font-medium text-green-600">
                          + {formatCurrency(contrib.amount)}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {format(new Date(contrib.contribution_date), "d 'de' MMMM", { locale: es })}
                        </p>
                      </div>
                    </div>
                    {contrib.notes && (
                      <p className="text-sm text-muted-foreground">{contrib.notes}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
