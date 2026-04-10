import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, Plus, Target, Calendar, TrendingUp, CheckCircle2, Pause, Play, Edit, Trash2 } from 'lucide-react';
import { useGoals, useUpdateGoal, useDeleteGoal } from '@/hooks/useGoals';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import type { Goal } from '@/types';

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

export function GoalsPage() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<'active' | 'completed' | 'paused' | undefined>('active');
  
  const { data: goals, isLoading } = useGoals(filter);
  const updateGoal = useUpdateGoal();
  const deleteGoal = useDeleteGoal();

  const activeGoals = goals?.filter(g => g.status === 'active') || [];
  const completedGoals = goals?.filter(g => g.status === 'completed') || [];
  const pausedGoals = goals?.filter(g => g.status === 'paused') || [];

  const handleDelete = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('¿Estás seguro de eliminar esta meta?')) {
      deleteGoal.mutate(id);
    }
  };

  const totalSaved = activeGoals.reduce(
    (sum, g) => sum + parseFloat(String(g.current_amount)),
    0
  );
  const totalTarget = activeGoals.reduce(
    (sum, g) => sum + parseFloat(String(g.target_amount)),
    0
  );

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

  const handleTogglePause = (goal: Goal) => {
    const newStatus = goal.status === 'active' ? 'paused' : 'active';
    updateGoal.mutate({
      id: goal.id,
      data: { status: newStatus },
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Metas de Ahorro</h1>
          <p className="text-muted-foreground">
            {activeGoals.length} metas activas · Ahorrado: {formatCurrency(totalSaved)} de {formatCurrency(totalTarget)}
          </p>
        </div>
        <Button onClick={() => navigate('/goals/new')}>
          <Plus className="h-4 w-4 mr-2" />
          Nueva Meta
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Metas Activas</p>
                <p className="text-2xl font-bold text-primary">{activeGoals.length}</p>
              </div>
              <Target className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Ahorrado</p>
                <p className="text-2xl font-bold text-green-600">{formatCurrency(totalSaved)}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Completadas</p>
                <p className="text-2xl font-bold text-emerald-600">{completedGoals.length}</p>
              </div>
              <CheckCircle2 className="h-8 w-8 text-emerald-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        <Button
          variant={filter === 'active' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('active')}
        >
          Activas ({activeGoals.length})
        </Button>
        <Button
          variant={filter === 'paused' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('paused')}
        >
          Pausadas ({pausedGoals.length})
        </Button>
        <Button
          variant={filter === 'completed' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('completed')}
        >
          Completadas ({completedGoals.length})
        </Button>
      </div>

      {/* Goals List */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <>
          {activeGoals.length === 0 && pausedGoals.length === 0 && completedGoals.length === 0 && (
            <Card>
              <CardContent className="text-center py-12">
                <Target className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                <p className="text-muted-foreground">No tenés metas registradas</p>
                <Button
                  variant="link"
                  onClick={() => navigate('/goals/new')}
                >
                  Creá tu primera meta
                </Button>
              </CardContent>
            </Card>
          )}

          {(activeGoals.length > 0 || pausedGoals.length > 0 || completedGoals.length > 0) && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...activeGoals, ...pausedGoals, ...completedGoals].map((goal) => (
                <Card
                  key={goal.id}
                  className={`hover:shadow-md transition-shadow cursor-pointer ${
                    goal.status === 'paused' ? 'opacity-70' : ''
                  }`}
                  onClick={() => navigate(`/goals/${goal.id}`)}
                >
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-lg">{goal.name}</CardTitle>
                      <span className={`text-xs px-2 py-1 rounded-full ${CATEGORY_COLORS[goal.category]}`}>
                        {CATEGORY_LABELS[goal.category]}
                      </span>
                    </div>
                    {goal.deadline && (
                      <CardDescription className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {format(new Date(goal.deadline), "d 'de' MMMM", { locale: es })}
                        {goal.days_remaining !== null && (
                          <span>· {goal.days_remaining} días restantes</span>
                        )}
                      </CardDescription>
                    )}
                  </CardHeader>
                  <CardContent>
                    {/* Progress */}
                    <div className="mb-3">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-muted-foreground">
                          {formatCurrency(goal.current_amount)}
                        </span>
                        <span className="font-medium">
                          {formatCurrency(goal.target_amount)}
                        </span>
                      </div>
                      <div className="h-3 bg-slate-700 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all ${
                            goal.status === 'completed'
                              ? 'bg-green-500'
                              : goal.status === 'paused'
                              ? 'bg-yellow-500'
                              : 'bg-primary'
                          }`}
                          style={{ width: `${Math.min(Number(goal.progress_percentage), 100)}%` }}
                        />
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 text-right">
                        {Number(goal.progress_percentage).toFixed(1)}%
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex justify-between items-center">
                      <div className="flex gap-2">
                        {goal.status !== 'completed' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleTogglePause(goal);
                            }}
                          >
                            {goal.status === 'paused' ? (
                              <Play className="h-4 w-4 text-green-500" />
                            ) : (
                              <Pause className="h-4 w-4 text-yellow-500" />
                            )}
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/goals/${goal.id}/edit`);
                          }}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => handleDelete(goal.id, e)}
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                      {goal.status === 'completed' && (
                        <span className="text-xs text-green-600 font-medium flex items-center gap-1">
                          <CheckCircle2 className="h-4 w-4" />
                          Completada
                        </span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
