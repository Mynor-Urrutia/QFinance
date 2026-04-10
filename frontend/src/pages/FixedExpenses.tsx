import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, Plus, Zap, Droplets, Wifi, Phone, Home, CreditCard, Shield, Clock, Edit, Trash2, DollarSign, CheckCircle2, X } from 'lucide-react';
import { useFixedExpenses, useFixedExpenseSummary, useDeleteFixedExpense, usePayFixedExpense } from '@/hooks/useFixedExpenses';
import { useCategories } from '@/hooks/useTransactions';
import { useAccounts } from '@/hooks/useAccounts';
import type { FixedExpense } from '@/types';

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  electricity: <Zap className="h-5 w-5" />,
  water: <Droplets className="h-5 w-5" />,
  gas: <Zap className="h-5 w-5" />,
  internet: <Wifi className="h-5 w-5" />,
  phone: <Phone className="h-5 w-5" />,
  mobile: <Phone className="h-5 w-5" />,
  rent: <Home className="h-5 w-5" />,
  insurance: <Shield className="h-5 w-5" />,
  subscription: <CreditCard className="h-5 w-5" />,
  membership: <CreditCard className="h-5 w-5" />,
  maintenance: <Clock className="h-5 w-5" />,
  property_tax: <DollarSign className="h-5 w-5" />,
  condo_fee: <Home className="h-5 w-5" />,
  childcare: <Home className="h-5 w-5" />,
  tuition: <CreditCard className="h-5 w-5" />,
  pension: <DollarSign className="h-5 w-5" />,
  other: <DollarSign className="h-5 w-5" />,
};

const CATEGORY_LABELS: Record<string, string> = {
  electricity: 'Electricidad',
  water: 'Agua',
  gas: 'Gas',
  internet: 'Internet',
  phone: 'Teléfono',
  mobile: 'Celular',
  rent: 'Alquiler',
  insurance: 'Seguro',
  subscription: 'Suscripción',
  membership: 'Membresía',
  maintenance: 'Mantenimiento',
  property_tax: 'Impuesto Predial',
  condo_fee: 'Cuota Condominio',
  childcare: 'Cuidado de Niños',
  tuition: 'Matrícula',
  pension: 'Pensión',
  other: 'Otro',
};

const CURRENCY_SYMBOLS: Record<string, string> = {
  GTQ: 'Q',
  USD: '$',
  MXN: 'MXN$',
};

const formatCurrency = (value: string | number | null | undefined, currency: string = 'GTQ') => {
  if (value === null || value === undefined || value === '') {
    return 'Q0.00';
  }
  const num = typeof value === 'number' 
    ? value 
    : parseFloat(String(value));
  if (isNaN(num)) {
    return 'Q0.00';
  }
  const symbol = CURRENCY_SYMBOLS[currency] || 'Q';
  return `${symbol}${num.toLocaleString('es-AR', {
    minimumFractionDigits: 2,
  })}`;
};

interface PayFormData {
  date: string;
  category: string;
  account: string;
  notes: string;
}

const today = new Date().toISOString().split('T')[0];

export function FixedExpensesPage() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<'active' | 'all' | 'inactive'>('active');
  const [payingExpenseId, setPayingExpenseId] = useState<number | null>(null);
  const [payForm, setPayForm] = useState<PayFormData>({ date: today, category: '', account: '', notes: '' });

  const { data: expenses, isLoading } = useFixedExpenses(
    filter === 'all' ? {} : filter === 'active' ? { is_active: true } : { is_active: false }
  );
  const { data: summary } = useFixedExpenseSummary();
  const { data: categories } = useCategories();
  const { data: accounts } = useAccounts({ active: true });
  const deleteExpense = useDeleteFixedExpense();
  const payExpense = usePayFixedExpense();

  const expenseCategories = categories?.filter(c => c.type === 'expense') || [];
  const availableAccounts = accounts?.filter(a => a.type !== 'credit_card') || [];

  const handleDelete = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('¿Estás seguro de eliminar este gasto fijo?')) {
      deleteExpense.mutate(id);
    }
  };

  const handleOpenPay = (expense: FixedExpense, e: React.MouseEvent) => {
    e.stopPropagation();
    setPayingExpenseId(expense.id);
    setPayForm({ date: today, category: '', account: '', notes: '' });
  };

  const handleCancelPay = () => {
    setPayingExpenseId(null);
  };

  const handleConfirmPay = (expenseId: number) => {
    if (!payForm.category) return;
    payExpense.mutate(
      {
        id: expenseId,
        data: {
          date: payForm.date,
          category: parseInt(payForm.category),
          account: payForm.account ? parseInt(payForm.account) : undefined,
          notes: payForm.notes || undefined,
        },
      },
      {
        onSuccess: () => {
          setPayingExpenseId(null);
        },
      }
    );
  };

  const getCategoryIcon = (category: string) => {
    return CATEGORY_ICONS[category] || <DollarSign className="h-5 w-5" />;
  };

  // Group expenses by category
  const groupedExpenses = expenses?.reduce((acc, expense) => {
    const cat = expense.category;
    if (!acc[cat]) {
      acc[cat] = [];
    }
    acc[cat].push(expense);
    return acc;
  }, {} as Record<string, typeof expenses>);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Gastos Fijos</h1>
          <p className="text-muted-foreground">
            {summary?.total_active || 0} gastos activos · Mensual: {formatCurrency(summary?.total_monthly || '0')}
          </p>
        </div>
        <Button onClick={() => navigate('/fixed-expenses/new')}>
          <Plus className="h-4 w-4 mr-2" />
          Nuevo Gasto Fijo
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Gastos Activos</p>
                <p className="text-2xl font-bold text-primary">{summary?.total_active || 0}</p>
              </div>
              <Clock className="h-8 w-8 text-primary/50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Mensual</p>
                <p className="text-2xl font-bold text-red-600">{formatCurrency(summary?.total_monthly || '0')}</p>
              </div>
              <DollarSign className="h-8 w-8 text-red-500/50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Anual</p>
                <p className="text-2xl font-bold text-orange-600">{formatCurrency(summary?.total_annual || '0')}</p>
              </div>
              <DollarSign className="h-8 w-8 text-orange-500/50" />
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
          Activos
        </Button>
        <Button
          variant={filter === 'inactive' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('inactive')}
        >
          Inactivos
        </Button>
        <Button
          variant={filter === 'all' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('all')}
        >
          Todos
        </Button>
      </div>

      {/* Expenses List */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : expenses?.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Clock className="h-12 w-12 mx-auto mb-3 text-gray-400" />
            <p className="text-muted-foreground">No tenés gastos fijos registrados</p>
            <Button
              variant="link"
              onClick={() => navigate('/fixed-expenses/new')}
            >
              Registrá tu primer gasto fijo
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {groupedExpenses && Object.entries(groupedExpenses).map(([category, categoryExpenses]) => (
            <Card key={category}>
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    {getCategoryIcon(category)}
                  </div>
                  <div>
                    <CardTitle className="text-lg">
                      {CATEGORY_LABELS[category] || category}
                    </CardTitle>
                    <CardDescription>
                      {categoryExpenses?.length} gasto{categoryExpenses?.length !== 1 ? 's' : ''}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {categoryExpenses?.map((expense) => (
                    <div key={expense.id} className={`rounded-lg border ${!expense.is_active ? 'opacity-50' : ''}`}>
                      <div className="flex items-center justify-between p-3 hover:bg-slate-800/50 transition-colors">
                        <div className="flex-1">
                          <div className="flex items-center gap-3">
                            <p className="font-medium">{expense.name}</p>
                            {expense.auto_pay && (
                              <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-400">
                                Auto-pago
                              </span>
                            )}
                            {!expense.is_active && (
                              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-700 text-muted-foreground">
                                Inactivo
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                            <span>{expense.frequency_display}</span>
                            {expense.due_day && (
                              <span>Vence día {expense.due_day}</span>
                            )}
                            {expense.provider && (
                              <span>{expense.provider}</span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="font-semibold text-lg">
                              {formatCurrency(expense.amount, expense.currency)}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {formatCurrency(expense.monthly_amount)}/mes
                            </p>
                          </div>
                          <div className="flex gap-1">
                            {expense.is_active && payingExpenseId !== expense.id && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-green-400 hover:text-green-300 hover:bg-green-500/10"
                                onClick={(e) => handleOpenPay(expense, e)}
                              >
                                <DollarSign className="h-4 w-4" />
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => navigate(`/fixed-expenses/${expense.id}/edit`)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => handleDelete(expense.id, e)}
                            >
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          </div>
                        </div>
                      </div>

                      {/* Inline Pay Form */}
                      {payingExpenseId === expense.id && (
                        <div className="border-t px-3 pb-3 pt-3 bg-slate-900/50">
                          <p className="text-sm font-medium text-muted-foreground mb-3">
                            Registrar pago — <span className="text-foreground">{expense.name}</span> ({formatCurrency(expense.monthly_amount)}/mes)
                          </p>
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="text-xs text-muted-foreground mb-1 block">Fecha *</label>
                              <Input
                                type="date"
                                value={payForm.date}
                                onChange={(e) => setPayForm(f => ({ ...f, date: e.target.value }))}
                              />
                            </div>
                            <div>
                              <label className="text-xs text-muted-foreground mb-1 block">Categoría *</label>
                              <select
                                className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                                value={payForm.category}
                                onChange={(e) => setPayForm(f => ({ ...f, category: e.target.value }))}
                              >
                                <option value="">Seleccioná una categoría</option>
                                {expenseCategories.map(c => (
                                  <option key={c.id} value={c.id}>{c.name}</option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="text-xs text-muted-foreground mb-1 block">Cuenta (opcional)</label>
                              <select
                                className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                                value={payForm.account}
                                onChange={(e) => setPayForm(f => ({ ...f, account: e.target.value }))}
                              >
                                <option value="">Sin cuenta</option>
                                {availableAccounts.map(a => (
                                  <option key={a.id} value={a.id}>{a.name}</option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="text-xs text-muted-foreground mb-1 block">Notas (opcional)</label>
                              <Input
                                placeholder="Ej: Factura #123"
                                value={payForm.notes}
                                onChange={(e) => setPayForm(f => ({ ...f, notes: e.target.value }))}
                              />
                            </div>
                          </div>
                          <div className="flex gap-2 mt-3 justify-end">
                            <Button variant="ghost" size="sm" onClick={handleCancelPay}>
                              <X className="h-4 w-4 mr-1" />
                              Cancelar
                            </Button>
                            <Button
                              size="sm"
                              disabled={!payForm.category || payExpense.isPending}
                              onClick={() => handleConfirmPay(expense.id)}
                            >
                              {payExpense.isPending ? (
                                <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                              ) : (
                                <CheckCircle2 className="h-4 w-4 mr-1" />
                              )}
                              Confirmar Pago
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
