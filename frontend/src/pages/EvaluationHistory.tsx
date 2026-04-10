import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, CheckCircle2, HelpCircle, X, Clock, History } from 'lucide-react';
import { useEvaluationHistory } from '@/hooks/useEvaluations';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export function EvaluationHistoryPage() {
  const navigate = useNavigate();
  const { data: evaluations, isLoading } = useEvaluationHistory();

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

  const getRecommendationIcon = (rec: string) => {
    switch (rec) {
      case 'yes':
        return <CheckCircle2 className="h-5 w-5 text-green-500" />;
      case 'maybe':
        return <HelpCircle className="h-5 w-5 text-yellow-500" />;
      case 'no':
        return <X className="h-5 w-5 text-red-500" />;
      default:
        return null;
    }
  };

  const getRecommendationBadge = (rec: string) => {
    switch (rec) {
      case 'yes':
        return 'bg-green-500/20 text-green-400';
      case 'maybe':
        return 'bg-yellow-500/20 text-yellow-400';
      case 'no':
        return 'bg-red-500/20 text-red-400';
      default:
        return '';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Historial de Evaluaciones</h1>
          <p className="text-muted-foreground">
            Las compras que evaluaste recientemente
          </p>
        </div>
        <Button onClick={() => navigate('/evaluate')}>
          <Clock className="h-4 w-4 mr-2" />
          Nueva Evaluación
        </Button>
      </div>

      {/* Evaluations List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-5 w-5" />
            Evaluaciones
          </CardTitle>
          <CardDescription>
            {evaluations?.length || 0} compras evaluadas
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : evaluations?.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Clock className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>No hay evaluaciones registradas</p>
              <Button
                variant="link"
                onClick={() => navigate('/evaluate')}
              >
                Evaluá tu primera compra
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {evaluations?.map((evaluation) => (
                <div
                  key={evaluation.id}
                  className="border rounded-lg p-4 hover:bg-slate-800/50 transition-colors"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      {getRecommendationIcon(evaluation.recommendation)}
                      <div>
                        <h3 className="font-semibold">{evaluation.item_name}</h3>
                        <p className="text-sm text-muted-foreground">
                          {format(new Date(evaluation.created_at), "d 'de' MMMM 'de' yyyy, HH:mm", { locale: es })}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold">{formatCurrency(evaluation.price)}</p>
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getRecommendationBadge(evaluation.recommendation)}`}>
                        {evaluation.recommendation_display}
                      </span>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="flex flex-wrap gap-2 mb-3">
                    <span className={`text-xs px-2 py-1 rounded ${
                      evaluation.is_necessary ? 'bg-blue-500/20 text-blue-400' : 'bg-slate-700 text-muted-foreground'
                    }`}>
                      {evaluation.is_necessary ? '✓ Necesario' : '✗ No necesario'}
                    </span>
                    <span className={`text-xs px-2 py-1 rounded ${
                      evaluation.is_planned ? 'bg-purple-500/20 text-purple-400' : 'bg-slate-700 text-muted-foreground'
                    }`}>
                      {evaluation.is_planned ? '✓ Planeado' : '✗ No planeado'}
                    </span>
                    <span className="text-xs px-2 py-1 rounded bg-slate-700 text-muted-foreground">
                      Urgencia: {evaluation.urgency_display}
                    </span>
                  </div>

                  {/* Suggestion if exists */}
                  {evaluation.suggestion && (
                    <div className="text-sm text-muted-foreground bg-slate-800/50 p-2 rounded">
                      💡 {evaluation.suggestion}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
