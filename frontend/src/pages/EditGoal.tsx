import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, ArrowLeft } from 'lucide-react';
import { useGoal, useUpdateGoal, useDeleteGoal } from '@/hooks/useGoals';

const CATEGORY_OPTIONS = [
  { value: 'emergency', label: 'Emergencia' },
  { value: 'vacations', label: 'Vacaciones' },
  { value: 'purchase', label: 'Compra Grande' },
  { value: 'retirement', label: 'Jubilación' },
  { value: 'investment', label: 'Inversión' },
  { value: 'other', label: 'Otro' },
];

const STATUS_OPTIONS = [
  { value: 'active', label: 'Activa' },
  { value: 'paused', label: 'Pausada' },
  { value: 'completed', label: 'Completada' },
];

interface GoalFormData {
  name: string;
  target_amount: string;
  current_amount: string;
  deadline: string;
  category: string;
  status: string;
  notes: string;
}

export function EditGoalPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const goalId = parseInt(id || '0');
  
  const { data: goal, isLoading } = useGoal(goalId);
  const updateGoal = useUpdateGoal();
  const deleteGoal = useDeleteGoal();

  const { register, handleSubmit, reset, formState: { errors } } = useForm<GoalFormData>();

  useEffect(() => {
    if (goal) {
      reset({
        name: goal.name,
        target_amount: String(goal.target_amount),
        current_amount: String(goal.current_amount),
        deadline: goal.deadline || '',
        category: goal.category,
        status: goal.status,
        notes: goal.notes || '',
      });
    }
  }, [goal, reset]);

  const onSubmit = (data: GoalFormData) => {
    updateGoal.mutate({
      id: goalId,
      data: {
        name: data.name,
        target_amount: parseFloat(data.target_amount),
        current_amount: parseFloat(data.current_amount) || 0,
        deadline: data.deadline || undefined,
        category: data.category as 'emergency' | 'vacations' | 'purchase' | 'retirement' | 'investment' | 'other',
        status: data.status as 'active' | 'paused' | 'completed',
        notes: data.notes,
      },
    }, {
      onSuccess: () => navigate('/goals'),
    });
  };

  const handleDelete = () => {
    if (confirm('¿Estás seguro de eliminar esta meta? Esta acción no se puede deshacer.')) {
      deleteGoal.mutate(goalId, {
        onSuccess: () => navigate('/goals'),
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

  if (!goal) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Meta no encontrada</p>
        <Button variant="link" onClick={() => navigate('/goals')}>
          Volver a metas
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" onClick={() => navigate('/goals')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Volver
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Editar Meta</CardTitle>
          <CardDescription>
            Modificá los datos de tu meta de ahorro
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Name */}
            <div className="space-y-2">
              <Label htmlFor="name">Nombre de la meta</Label>
              <Input
                id="name"
                placeholder="Ej: Viaje a la playa"
                {...register('name', { required: 'El nombre es requerido' })}
              />
              {errors.name && (
                <p className="text-sm text-red-500">{errors.name.message}</p>
              )}
            </div>

            {/* Category */}
            <div className="space-y-2">
              <Label htmlFor="category">Categoría</Label>
              <select
                {...register('category')}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {CATEGORY_OPTIONS.map(cat => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Amounts */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="target_amount">Monto objetivo (Q)</Label>
                <Input
                  id="target_amount"
                  type="number"
                  step="0.01"
                  min="0"
                  {...register('target_amount', { 
                    required: 'El monto objetivo es requerido',
                    min: { value: 0.01, message: 'El monto debe ser mayor a 0' }
                  })}
                />
                {errors.target_amount && (
                  <p className="text-sm text-red-500">{errors.target_amount.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="current_amount">Monto actual (Q)</Label>
                <Input
                  id="current_amount"
                  type="number"
                  step="0.01"
                  min="0"
                  {...register('current_amount')}
                />
              </div>
            </div>

            {/* Deadline */}
            <div className="space-y-2">
              <Label htmlFor="deadline">Fecha límite (opcional)</Label>
              <Input
                id="deadline"
                type="date"
                {...register('deadline')}
              />
            </div>

            {/* Status */}
            <div className="space-y-2">
              <Label htmlFor="status">Estado</Label>
              <select
                {...register('status')}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {STATUS_OPTIONS.map(opt => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label htmlFor="notes">Notas</Label>
              <textarea
                id="notes"
                rows={3}
                className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
                disabled={updateGoal.isPending}
              >
                Eliminar Meta
              </Button>
              <div className="flex-1" />
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/goals')}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={updateGoal.isPending}
              >
                {updateGoal.isPending ? (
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
