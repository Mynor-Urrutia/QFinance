import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, ArrowLeft, DollarSign, CreditCard, TrendingUp, CheckCircle2, ExternalLink } from 'lucide-react';
import { useDebt, useAddDebtPayment } from '@/hooks/useDebts';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const DEBT_TYPE_LABELS: Record<string, string> = {
  credit_card: 'Tarjeta de Crédito',
  personal_loan: 'Préstamo Personal',
  mortgage: 'Hipoteca',
  auto_loan: 'Préstamo Automotriz',
  student_loan: 'Préstamo Estudiantil',
  other: 'Otro',
};

export function DebtDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: debt, isLoading } = useDebt(Number(id));
  const addPayment = useAddDebtPayment();

  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [paymentMode, setPaymentMode] = useState<'full' | 'minimum' | 'custom'>('full');
  const [paymentData, setPaymentData] = useState({
    amount: '',
    principal_amount: '',
    interest_amount: '',
    is_minimum_payment: false,
    payment_date: new Date().toISOString().split('T')[0],
    notes: '',
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!debt) {
    return (
      <div className="text-center py-8">
        <p>Deuda no encontrada</p>
        <Button variant="link" onClick={() => navigate('/debts')}>
          Volver a deudas
        </Button>
      </div>
    );
  }

  const formatCurrency = (value: string | number | null | undefined) => {
    if (value === null || value === undefined || value === '') {
      return 'Q0.00';
    }
    const num = typeof value === 'number' 
      ? value 
      : parseFloat(String(value));
    if (isNaN(num)) {
      return 'Q0.00';
    }
    return `Q${num.toLocaleString('es-AR', {
      minimumFractionDigits: 2,
    })}`;
  };

  const handlePaymentModeChange = (mode: 'full' | 'minimum' | 'custom') => {
    setPaymentMode(mode);
    if (mode === 'minimum' && debt.minimum_payment) {
      setPaymentData({
        ...paymentData,
        amount: String(debt.minimum_payment),
        principal_amount: '',
        interest_amount: '',
        is_minimum_payment: true,
      });
    } else if (mode === 'full') {
      setPaymentData({
        ...paymentData,
        amount: String(debt.remaining_amount),
        principal_amount: '',
        interest_amount: '',
        is_minimum_payment: false,
      });
    }
  };

  const handleAddPayment = () => {
    addPayment.mutate({
      debtId: debt.id,
      data: {
        amount: parseFloat(paymentData.amount),
        principal_amount: paymentData.principal_amount ? parseFloat(paymentData.principal_amount) : undefined,
        interest_amount: paymentData.interest_amount ? parseFloat(paymentData.interest_amount) : undefined,
        is_minimum_payment: paymentData.is_minimum_payment,
        payment_date: paymentData.payment_date,
        notes: paymentData.notes,
      },
    }, {
      onSuccess: () => {
        setShowPaymentForm(false);
        setPaymentData({
          amount: '',
          principal_amount: '',
          interest_amount: '',
          is_minimum_payment: false,
          payment_date: new Date().toISOString().split('T')[0],
          notes: '',
        });
        setPaymentMode('full');
      },
    });
  };

  const totalInterestPaid = debt.payments.reduce(
    (sum, p) => sum + parseFloat(String(p.interest_amount || 0)),
    0
  );
  const totalPrincipalPaid = debt.payments.reduce(
    (sum, p) => sum + parseFloat(String(p.principal_amount || 0)),
    0
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/debts')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Volver
        </Button>
      </div>

      {/* Debt Info */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Info */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-2xl">{debt.creditor_name}</CardTitle>
                <CardDescription className="flex items-center gap-2 mt-1">
                  <span className="px-2 py-0.5 bg-slate-700 text-slate-200 rounded-full text-sm">
                    {DEBT_TYPE_LABELS[debt.debt_type] || debt.debt_type}
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-sm ${
                    debt.status === 'active' ? 'bg-green-500/20 text-green-400' :
                    debt.status === 'paid' ? 'bg-blue-500/20 text-blue-400' :
                    'bg-red-500/20 text-red-400'
                  }`}>
                    {debt.status === 'active' ? 'Activa' : debt.status === 'paid' ? 'Pagada' : 'Vencida'}
                  </span>
                </CardDescription>
              </div>
              <CreditCard className="h-8 w-8 text-gray-400" />
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Amounts */}
            {debt.debt_type === 'credit_card' ? (
              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 bg-slate-800/50 rounded-lg text-center">
                  <p className="text-sm text-muted-foreground">Límite</p>
                  <p className="text-xl font-bold">{formatCurrency(debt.original_amount)}</p>
                </div>
                <div className="p-4 bg-red-500/10 rounded-lg text-center">
                  <p className="text-sm text-muted-foreground">Consumido</p>
                  <p className="text-xl font-bold text-red-400">{formatCurrency(debt.calculated_total)}</p>
                </div>
                <div className="p-4 bg-green-500/10 rounded-lg text-center">
                  <p className="text-sm text-muted-foreground">Disponible</p>
                  <p className="text-xl font-bold text-green-400">{formatCurrency(debt.available_credit)}</p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 bg-slate-800/50 rounded-lg text-center">
                  <p className="text-sm text-muted-foreground">Deuda Original</p>
                  <p className="text-xl font-bold">{formatCurrency(debt.original_amount)}</p>
                </div>
                <div className="p-4 bg-red-500/10 rounded-lg text-center">
                  <p className="text-sm text-muted-foreground">Monto Restante</p>
                  <p className="text-xl font-bold text-red-400">{formatCurrency(debt.remaining_amount)}</p>
                </div>
                <div className="p-4 bg-green-500/10 rounded-lg text-center">
                  <p className="text-sm text-muted-foreground">Total Pagado</p>
                  <p className="text-xl font-bold text-green-400">
                    {formatCurrency(parseFloat(String(debt.original_amount)) - parseFloat(String(debt.remaining_amount)))}
                  </p>
                </div>
              </div>
            )}

            {/* Progress bar */}
            <div>
              <div className="flex justify-between text-sm mb-2">
                {debt.debt_type === 'credit_card' ? (
                  <>
                    <span>Crédito utilizado</span>
                    <span className="font-medium">
                      {parseFloat(String(debt.original_amount)) > 0
                        ? `${Math.round(((debt.calculated_total ?? 0) / parseFloat(String(debt.original_amount))) * 100)}%`
                        : '0%'}
                    </span>
                  </>
                ) : (
                  <>
                    <span>Progreso de pago</span>
                    <span className="font-medium">{debt.progress_percentage}%</span>
                  </>
                )}
              </div>
              <div className="h-4 bg-slate-700 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all ${debt.debt_type === 'credit_card' ? 'bg-red-500' : 'bg-green-500'}`}
                  style={{
                    width: debt.debt_type === 'credit_card'
                      ? `${Math.min(parseFloat(String(debt.original_amount)) > 0
                          ? ((debt.calculated_total ?? 0) / parseFloat(String(debt.original_amount))) * 100
                          : 0, 100)}%`
                      : `${debt.progress_percentage}%`,
                  }}
                />
              </div>
            </div>

            {/* Payment Summary */}
            <div className="grid grid-cols-2 gap-4 p-4 bg-blue-500/10 rounded-lg">
              <div>
                <p className="text-sm text-muted-foreground">Total a Capital</p>
                <p className="text-lg font-bold text-blue-400">{formatCurrency(totalPrincipalPaid)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total a Intereses</p>
                <p className="text-lg font-bold text-orange-600">{formatCurrency(totalInterestPaid)}</p>
              </div>
            </div>

            {/* Details */}
            <div className="grid grid-cols-2 gap-4 text-sm">
              {Number(debt.interest_rate) > 0 && (
                <div className="flex justify-between p-2 bg-slate-800/50 rounded">
                  <span className="text-muted-foreground">Tasa de interés (TNA)</span>
                  <span className="font-medium">{debt.interest_rate}%</span>
                </div>
              )}
              <div className="flex justify-between p-2 bg-slate-800/50 rounded">
                <span className="text-muted-foreground">Día de vencimiento</span>
                <span className="font-medium">Día {debt.due_day}</span>
              </div>
              
              {debt.minimum_payment && (
                <div className="flex justify-between p-2 bg-yellow-500/10 rounded">
                  <span className="text-muted-foreground">Pago mínimo</span>
                  <span className="font-medium text-yellow-400">{formatCurrency(debt.minimum_payment)}</span>
                </div>
              )}
              {debt.monthly_payment && (
                <div className="flex justify-between p-2 bg-slate-800/50 rounded">
                  <span className="text-muted-foreground">Pago mensual pactado</span>
                  <span className="font-medium">{formatCurrency(debt.monthly_payment)}</span>
                </div>
              )}
              
            </div>

            {debt.notes && (
              <div className="p-3 bg-slate-800/50 rounded-lg">
                <p className="text-sm text-muted-foreground mb-1">Notas</p>
                <p className="text-sm">{debt.notes}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Payments Card */}
        {debt.debt_type === 'credit_card' ? (
          /* Credit Card Panel — read-only, payment happens in AccountDetail */
          <Card>
            <CardHeader>
              <CardTitle>Tarjeta Vinculada</CardTitle>
              <CardDescription>Gestioná el pago desde la cuenta</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Consumed / Available summary */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-red-500/10 rounded-lg text-center">
                  <p className="text-xs text-muted-foreground">Consumido</p>
                  <p className="text-lg font-bold text-red-400">{formatCurrency(debt.calculated_total)}</p>
                </div>
                <div className="p-3 bg-green-500/10 rounded-lg text-center">
                  <p className="text-xs text-muted-foreground">Disponible</p>
                  <p className="text-lg font-bold text-green-400">{formatCurrency(debt.available_credit)}</p>
                </div>
              </div>

              {/* Progress bar */}
              {parseFloat(String(debt.original_amount)) > 0 && (
                <div>
                  <div className="flex justify-between text-xs text-muted-foreground mb-1">
                    <span>0</span>
                    <span>Límite: {formatCurrency(debt.original_amount)}</span>
                  </div>
                  <div className="h-3 bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-red-500 transition-all"
                      style={{
                        width: `${Math.min(
                          ((debt.calculated_total ?? 0) / parseFloat(String(debt.original_amount))) * 100,
                          100,
                        )}%`,
                      }}
                    />
                  </div>
                  <p className="text-xs text-right text-muted-foreground mt-1">
                    {Math.round(((debt.calculated_total ?? 0) / parseFloat(String(debt.original_amount))) * 100)}% usado
                  </p>
                </div>
              )}

              {/* Link to Account */}
              {debt.linked_account_id && (
                <Button
                  className="w-full bg-blue-600 hover:bg-blue-700"
                  onClick={() => navigate(`/accounts/${debt.linked_account_id}`)}
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Ver y pagar tarjeta
                </Button>
              )}

              {/* Payment history (read-only) */}
              {debt.payments.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-2">Pagos realizados</p>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {debt.payments.map((payment) => (
                      <div key={payment.id} className="flex justify-between items-center p-2 border rounded text-sm">
                        <div>
                          <p className="font-medium text-green-400">{formatCurrency(payment.amount)}</p>
                          <p className="text-xs text-muted-foreground">
                            {format(new Date(payment.payment_date), "d 'de' MMM, yyyy", { locale: es })}
                          </p>
                        </div>
                        {payment.notes && (
                          <p className="text-xs text-muted-foreground max-w-[100px] truncate">{payment.notes}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {debt.payments.length === 0 && (
                <div className="text-center py-6 text-muted-foreground">
                  <CreditCard className="h-10 w-10 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">Sin pagos registrados</p>
                </div>
              )}
            </CardContent>
          </Card>
        ) : (
          /* Regular Debt - Show payments */
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Historial</CardTitle>
                <CardDescription>{debt.payments.length} pagos</CardDescription>
              </div>
              {debt.status === 'active' && (
                <Button size="sm" onClick={() => setShowPaymentForm(!showPaymentForm)}>
                  <DollarSign className="h-4 w-4 mr-1" />
                  Pagar
                </Button>
              )}
            </CardHeader>
            <CardContent>
            {/* Add Payment Form */}
            {showPaymentForm && (
              <div className="mb-4 p-4 border-2 border-primary rounded-lg bg-primary/5">
                <h4 className="font-semibold mb-3">Registrar Pago</h4>
                
                {/* Payment Mode Selector */}
                <div className="flex gap-2 mb-4">
                  <button
                    type="button"
                    onClick={() => handlePaymentModeChange('minimum')}
                    className={`flex-1 px-3 py-2 text-sm rounded-lg border ${
                      paymentMode === 'minimum' ? 'bg-yellow-500/20 border-yellow-500' : 'bg-slate-800'
                    }`}
                    disabled={!debt.minimum_payment}
                  >
                    Mínimo
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePaymentModeChange('full')}
                    className={`flex-1 px-3 py-2 text-sm rounded-lg border ${
                      paymentMode === 'full' ? 'bg-green-500/20 border-green-500' : 'bg-slate-800'
                    }`}
                  >
                    Completo
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePaymentModeChange('custom')}
                    className={`flex-1 px-3 py-2 text-sm rounded-lg border ${
                      paymentMode === 'custom' ? 'bg-blue-500/20 border-blue-500' : 'bg-slate-800'
                    }`}
                  >
                    Personalizado
                  </button>
                </div>

                <div className="space-y-3">
                  {/* Total Amount */}
                  <div>
                    <Label htmlFor="payment_amount">Monto Total (Q)</Label>
                    <Input
                      id="payment_amount"
                      type="number"
                      step="0.01"
                      value={paymentData.amount}
                      onChange={(e) => setPaymentData({ ...paymentData, amount: e.target.value })}
                      placeholder="0.00"
                    />
                  </div>

                  {/* Custom: Capital vs Interest */}
                  {paymentMode === 'custom' && (
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label htmlFor="principal_amount">A Capital (Q)</Label>
                        <Input
                          id="principal_amount"
                          type="number"
                          step="0.01"
                          value={paymentData.principal_amount}
                          onChange={(e) => setPaymentData({ ...paymentData, principal_amount: e.target.value })}
                          placeholder="0.00"
                        />
                      </div>
                      <div>
                        <Label htmlFor="interest_amount">A Intereses (Q)</Label>
                        <Input
                          id="interest_amount"
                          type="number"
                          step="0.01"
                          value={paymentData.interest_amount}
                          onChange={(e) => setPaymentData({ ...paymentData, interest_amount: e.target.value })}
                          placeholder="0.00"
                        />
                      </div>
                    </div>
                  )}

                  {/* Date */}
                  <div>
                    <Label htmlFor="payment_date">Fecha</Label>
                    <Input
                      id="payment_date"
                      type="date"
                      value={paymentData.payment_date}
                      onChange={(e) => setPaymentData({ ...paymentData, payment_date: e.target.value })}
                    />
                  </div>

                  {/* Notes */}
                  <div>
                    <Label htmlFor="payment_notes">Notas (opcional)</Label>
                    <Input
                      id="payment_notes"
                      value={paymentData.notes}
                      onChange={(e) => setPaymentData({ ...paymentData, notes: e.target.value })}
                      placeholder="Ej: Pago mensual"
                    />
                  </div>

                  <div className="flex gap-2 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setShowPaymentForm(false);
                        setPaymentMode('full');
                      }}
                    >
                      Cancelar
                    </Button>
                    <Button
                      size="sm"
                      className="flex-1"
                      onClick={handleAddPayment}
                      disabled={!paymentData.amount || addPayment.isPending}
                    >
                      {addPayment.isPending ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                          Guardando...
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="h-4 w-4 mr-1" />
                          Confirmar
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Payments List */}
            {debt.payments.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <DollarSign className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>No hay pagos registrados</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {debt.payments.map((payment) => (
                  <div
                    key={payment.id}
                    className="p-3 border rounded-lg hover:bg-slate-800/50"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 bg-green-500/20 rounded-full">
                          <TrendingUp className="h-3 w-3 text-green-400" />
                        </div>
                        <div>
                          <p className="font-semibold text-green-600">
                            {formatCurrency(payment.amount)}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {format(new Date(payment.payment_date), "d 'de' MMM, yyyy", { locale: es })}
                          </p>
                        </div>
                      </div>
                      {payment.is_minimum_payment && (
                        <span className="text-xs px-2 py-0.5 bg-yellow-500/20 text-yellow-400 rounded-full">
                          Mínimo
                        </span>
                      )}
                    </div>
                    {/* Capital vs Interest breakdown */}
                    {Number(payment.principal_amount) > 0 || Number(payment.interest_amount) > 0 ? (
                      <div className="grid grid-cols-2 gap-2 text-xs mt-2 pt-2 border-t">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Capital:</span>
                          <span className="font-medium">{formatCurrency(payment.principal_amount || 0)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Intereses:</span>
                          <span className="font-medium text-orange-600">{formatCurrency(payment.interest_amount || 0)}</span>
                        </div>
                      </div>
                    ) : null}
                    {payment.notes && (
                      <p className="text-xs text-muted-foreground mt-2 pt-2 border-t">{payment.notes}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
        )}
      </div>
    </div>
  );
}
