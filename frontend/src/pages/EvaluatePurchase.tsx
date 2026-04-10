import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, ShoppingBag, Check, HelpCircle, X, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useEvaluatePurchase } from '@/hooks/useEvaluations';

export function EvaluatePurchasePage() {
  const navigate = useNavigate();
  const evaluateMutation = useEvaluatePurchase();

  const [formData, setFormData] = useState({
    item_name: '',
    price: '',
    is_necessary: false,
    is_planned: false,
    urgency: 'medium' as 'low' | 'medium' | 'high',
  });

  const [result, setResult] = useState<{
    recommendation: 'yes' | 'maybe' | 'no';
    recommendation_display: string;
    impact_analysis: string;
    suggestion: string;
  } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    evaluateMutation.mutate({
      item_name: formData.item_name,
      price: parseFloat(formData.price),
      is_necessary: formData.is_necessary,
      is_planned: formData.is_planned,
      urgency: formData.urgency,
    }, {
      onSuccess: (data) => {
        setResult(data);
      },
    });
  };

  const resetForm = () => {
    setFormData({
      item_name: '',
      price: '',
      is_necessary: false,
      is_planned: false,
      urgency: 'medium',
    });
    setResult(null);
  };

  const getRecommendationIcon = (rec: string) => {
    switch (rec) {
      case 'yes':
        return <CheckCircle2 className="h-16 w-16 text-green-500" />;
      case 'maybe':
        return <HelpCircle className="h-16 w-16 text-yellow-500" />;
      case 'no':
        return <X className="h-16 w-16 text-red-500" />;
      default:
        return null;
    }
  };

  const getRecommendationBg = (rec: string) => {
    switch (rec) {
      case 'yes':
        return 'bg-green-500/10 border-green-500/30';
      case 'maybe':
        return 'bg-yellow-500/10 border-yellow-500/30';
      case 'no':
        return 'bg-red-500/10 border-red-500/30';
      default:
        return '';
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Evaluar Compra</h1>
        <p className="text-muted-foreground">
          ¿Deberías comprar esto? Te ayudamos a decidir
        </p>
      </div>

      {/* Form */}
      <Card>
        <CardHeader>
          <CardTitle>Detalles de la compra</CardTitle>
          <CardDescription>
            Completá los datos para evaluar si es una buena decisión
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Item Name */}
            <div className="space-y-2">
              <Label htmlFor="item_name">¿Qué querés comprar?</Label>
              <Input
                id="item_name"
                placeholder="Ej: iPhone 15 Pro, Viaje a Europa"
                value={formData.item_name}
                onChange={(e) => setFormData({ ...formData, item_name: e.target.value })}
                required
              />
            </div>

            {/* Price */}
            <div className="space-y-2">
              <Label htmlFor="price">Precio (Q)</Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                required
              />
            </div>

            {/* Questions */}
            <div className="space-y-4">
              <Label>Preguntas sobre la compra</Label>
              
              {/* Is Necessary */}
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <p className="font-medium">¿Es necesario?</p>
                  <p className="text-sm text-muted-foreground">¿Lo necesitás realmente en tu vida?</p>
                </div>
                <Button
                  type="button"
                  variant={formData.is_necessary ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFormData({ ...formData, is_necessary: !formData.is_necessary })}
                >
                  {formData.is_necessary ? (
                    <>
                      <Check className="h-4 w-4 mr-1" /> Sí
                    </>
                  ) : (
                    'No'
                  )}
                </Button>
              </div>

              {/* Is Planned */}
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <p className="font-medium">¿Ya lo tenías planeado?</p>
                  <p className="text-sm text-muted-foreground">¿Era parte de tu presupuesto?</p>
                </div>
                <Button
                  type="button"
                  variant={formData.is_planned ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFormData({ ...formData, is_planned: !formData.is_planned })}
                >
                  {formData.is_planned ? (
                    <>
                      <Check className="h-4 w-4 mr-1" /> Sí
                    </>
                  ) : (
                    'No'
                  )}
                </Button>
              </div>

              {/* Urgency */}
              <div className="p-4 border rounded-lg">
                <p className="font-medium mb-3">¿Qué tan urgente es?</p>
                <div className="flex gap-2">
                  {(['low', 'medium', 'high'] as const).map((level) => (
                    <Button
                      key={level}
                      type="button"
                      variant={formData.urgency === level ? 'default' : 'outline'}
                      className="flex-1"
                      onClick={() => setFormData({ ...formData, urgency: level })}
                    >
                      {level === 'low' && 'Baja'}
                      {level === 'medium' && 'Media'}
                      {level === 'high' && 'Alta'}
                    </Button>
                  ))}
                </div>
              </div>
            </div>

            {/* Submit */}
            <Button
              type="submit"
              className="w-full"
              size="lg"
              disabled={evaluateMutation.isPending}
            >
              {evaluateMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Evaluando...
                </>
              ) : (
                <>
                  <ShoppingBag className="mr-2 h-4 w-4" />
                  Evaluar
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Result */}
      {result && (
        <Card className={`border-2 ${getRecommendationBg(result.recommendation)}`}>
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              {getRecommendationIcon(result.recommendation)}
              
              <div>
                <h2 className="text-2xl font-bold">{result.recommendation_display}</h2>
                <p className="text-muted-foreground mt-2">{formData.item_name}</p>
                <p className="text-3xl font-bold mt-2">
                  Q{parseFloat(formData.price).toLocaleString('es-AR')}
                </p>
              </div>

              {/* Analysis */}
              <div className="text-left bg-slate-800/50 rounded-lg p-4">
                <h3 className="font-semibold mb-2">Análisis:</h3>
                <pre className="whitespace-pre-wrap text-sm text-foreground font-sans">
                  {result.impact_analysis}
                </pre>
              </div>

              {/* Suggestion */}
              {result.suggestion && (
                <div className="text-left bg-blue-500/10 rounded-lg p-4">
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-blue-400" />
                    Sugerencia
                  </h3>
                  <p className="text-sm text-foreground">{result.suggestion}</p>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-4 justify-center">
                <Button variant="outline" onClick={resetForm}>
                  Evaluar otra compra
                </Button>
                <Button onClick={() => navigate('/evaluations/history')}>
                  Ver historial
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
