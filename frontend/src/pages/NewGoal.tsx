import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, ArrowLeft } from 'lucide-react';
import { useCreateGoal } from '@/hooks/useGoals';

interface GoalFormData {
  name: string;
  target_amount: string;
  deadline: string;
  category: 'emergency' | 'vacations' | 'purchase' | 'retirement' | 'investment' | 'other';
  notes: string;
}

const CATEGORIES = [
  { value: 'emergency', label: 'Emergencia' },
  { value: 'vacations', label: 'Vacaciones' },
  { value: 'purchase', label: 'Compra Grande' },
  { value: 'retirement', label: 'Jubilación' },
  { value: 'investment', label: 'Inversión' },
  { value: 'other', label: 'Otro' },
];

export function NewGoalPage() {
  const navigate = useNavigate();
  const createGoal = useCreateGoal();

  const { register, handleSubmit, formState: { errors } } = useForm<GoalFormData>();

  const onSubmit = (data: GoalFormData) => {
    createGoal.mutate({
      name: data.name,
      target_amount: parseFloat(data.target_amount),
      deadline: data.deadline || undefined,
      category: data.category,
      notes: data.notes,
    }, {
      onSuccess: () => navigate('/goals'),
    });
  };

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
          <CardTitle>Nueva Meta de Ahorro</CardTitle>
          <CardDescription>
            Establecé un objetivo y empezá a trackear tu progreso
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Name */}
            <div className="space-y-2">
              <Label htmlFor="name">Nombre de la meta</Label>
              <Input
                id="name"
                placeholder="Ej: Vacaciones en Brasil 2025"
                {...register('name', { required: 'El nombre es requerido' })}
              />
              {errors.name && (
                <p className="text-sm text-red-500">{errors.name.message}</p>
              )}
            </div>

            {/* Target Amount */}
            <div className="space-y-2">
              <Label htmlFor="target_amount">Monto objetivo (Q)</Label>
              <Input
                id="target_amount"
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                {...register('target_amount', {
                  required: 'El monto es requerido',
                  min: { value: 1, message: 'El monto debe ser mayor a 0' }
                })}
              />
              {errors.target_amount && (
                <p className="text-sm text-red-500">{errors.target_amount.message}</p>
              )}
            </div>

            {/* Category */}
            <div className="space-y-2">
              <Label htmlFor="category">Categoría</Label>
              <select
                {...register('category', { required: 'La categoría es requerida' })}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="">Seleccionar categoría</option>
                {CATEGORIES.map(cat => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="text-sm text-red-500">{errors.category.message}</p>
              )}
            </div>

            {/* Deadline */}
            <div className="space-y-2">
              <Label htmlFor="deadline">Fecha límite (opcional)</Label>
              <Input
                id="deadline"
                type="date"
                {...register('deadline')}
              />
              <p className="text-sm text-gray-500">
                Dejá vacío si no tenés una fecha límite.
              </p>
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label htmlFor="notes">Notas (opcional)</Label>
              <Textarea
                id="notes"
                placeholder="Ej: Planeo ahorrar $50.000 por mes"
                {...register('notes')}
              />
            </div>

            {/* Submit */}
            <div className="flex gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/goals')}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={createGoal.isPending}>
                {createGoal.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creando...
                  </>
                ) : (
                  'Crear Meta'
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
