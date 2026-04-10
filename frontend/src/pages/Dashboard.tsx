import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { useSummary, useTransactions } from '@/hooks/useTransactions';
import { useAccountSummary } from '@/hooks/useAccounts';
import { useDebts } from '@/hooks/useDebts';
import { useFixedExpenseSummary } from '@/hooks/useFixedExpenses';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, TrendingUp, TrendingDown, Wallet, Banknote, CreditCard, Receipt } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import type { Transaction } from '@/types';

const COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6', '#ec4899', '#6b7280'];

export function DashboardPage() {
  const { data: summary, isLoading: summaryLoading } = useSummary();
  const { data: transactions, isLoading: transactionsLoading } = useTransactions({});
  const { data: accountsSummary } = useAccountSummary();
  const { data: debts } = useDebts();
  const { data: fixedExpensesSummary } = useFixedExpenseSummary();
  
  // Ensure transactions is always an array
  const allTransactions: Transaction[] = Array.isArray(transactions) ? transactions : ((transactions as unknown as { results?: Transaction[] })?.results || []);
  const recentTransactions = allTransactions.slice(0, 10);
  
  const balance = summary?.balance || 0;
  const totalIncome = summary?.total_income || 0;
  const totalExpense = summary?.total_expense || 0;
  
  // Available money: just accounts balance (excluding credit cards)
  const accountsBalance = accountsSummary?.available?.total || 0;
  const creditCardsBalance = accountsSummary?.credit?.total || 0;
  const activeDebts = debts?.filter(d => d.status === 'active') || [];
  const totalDebt = activeDebts.reduce((sum, d) => {
    // For credit cards use calculated_total (consumed amount), not remaining_amount (= credit_limit)
    if (d.debt_type === 'credit_card') {
      return sum + (d.calculated_total ?? 0);
    }
    return sum + parseFloat(String(d.remaining_amount));
  }, 0);

  // Prepare pie chart data
  const expenseByCategory = summary?.by_category
    ?.filter(c => c.type === 'expense')
    .map((c, i) => ({
      name: c.category__name,
      value: parseFloat(String(c.total)) || 0,
      color: COLORS[i % COLORS.length],
    })) || [];

  const incomeByCategory = summary?.by_category
    ?.filter(c => c.type === 'income')
    .map((c, i) => ({
      name: c.category__name,
      value: parseFloat(String(c.total)) || 0,
      color: COLORS[i % COLORS.length],
    })) || [];

  const formatCurrency = (value: number | string | null | undefined) => {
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
      maximumFractionDigits: 2,
    })}`;
  };

  if (summaryLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>

      {/* Stats Cards - Full Width */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <StatCard
          title="Dinero Disponible"
          value={formatCurrency(accountsBalance)}
          description="En cuentas"
          icon={Banknote}
          trend={accountsBalance >= 0 ? 'up' : 'down'}
          color={accountsBalance >= 0 ? 'green' : 'red'}
        />
        <StatCard
          title="Crédito Disponible"
          value={formatCurrency(creditCardsBalance)}
          description={`${accountsSummary?.credit_count || 0} tarjetas`}
          icon={CreditCard}
          trend="up"
          color="blue"
        />
        <StatCard
          title="Deuda Total"
          value={formatCurrency(totalDebt)}
          description={`${activeDebts.length} deudas activas`}
          icon={CreditCard}
          trend="down"
          color="red"
        />
        <StatCard
          title="Balance del Mes"
          value={formatCurrency(balance)}
          description="Ingresos - Gastos"
          icon={Wallet}
          trend={balance >= 0 ? 'up' : 'down'}
          color={balance >= 0 ? 'green' : 'red'}
        />
        <StatCard
          title="Ingresos del Mes"
          value={formatCurrency(totalIncome)}
          description="Este mes"
          icon={TrendingUp}
          trend="up"
          color="green"
        />
        <StatCard
          title="Egresos del Mes"
          value={formatCurrency(totalExpense)}
          description="Este mes"
          icon={TrendingDown}
          trend="down"
          color="red"
        />
        <StatCard
          title="Gastos Fijos"
          value={formatCurrency(parseFloat(String(fixedExpensesSummary?.total_monthly || 0)))}
          description={`${fixedExpensesSummary?.total_active || 0} activos · anual ${formatCurrency(parseFloat(String(fixedExpensesSummary?.total_annual || 0)))}`}
          icon={Receipt}
          trend="down"
          color="red"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Expense Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Gastos por Categoría</CardTitle>
            <CardDescription>Distribución de tus gastos este mes</CardDescription>
          </CardHeader>
          <CardContent>
            {expenseByCategory.length > 0 ? (
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={expenseByCategory}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="value"
                      label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                    >
                      {expenseByCategory.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <TrendingDown className="h-12 w-12 mx-auto mb-2 opacity-30" />
                  <p>No hay gastos registrados este mes</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Income Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Ingresos por Categoría</CardTitle>
            <CardDescription>Distribución de tus ingresos este mes</CardDescription>
          </CardHeader>
          <CardContent>
            {incomeByCategory.length > 0 ? (
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={incomeByCategory}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="value"
                      label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                    >
                      {incomeByCategory.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <TrendingUp className="h-12 w-12 mx-auto mb-2 opacity-30" />
                  <p>No hay ingresos registrados este mes</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Transactions - Full Width */}
      <Card>
        <CardHeader>
          <CardTitle>Últimas Transacciones</CardTitle>
          <CardDescription>Actividad reciente</CardDescription>
        </CardHeader>
        <CardContent>
          {transactionsLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : recentTransactions.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Wallet className="h-16 w-16 mx-auto mb-3 opacity-30" />
              <p className="text-lg">No hay transacciones registradas</p>
              <p className="text-sm">Registrá tu primera transacción para ver tu actividad</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b text-left text-sm text-muted-foreground">
                    <th className="pb-3 font-medium">Fecha</th>
                    <th className="pb-3 font-medium">Tipo</th>
                    <th className="pb-3 font-medium">Categoría</th>
                    <th className="pb-3 font-medium">Descripción</th>
                    <th className="pb-3 font-medium text-right">Monto</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {recentTransactions.map((transaction: Transaction) => (
                    <tr key={transaction.id} className="py-3">
                      <td className="py-3 text-sm">
                        {format(new Date(transaction.date), "d 'de' MMM yyyy", { locale: es })}
                      </td>
                      <td className="py-3">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                          transaction.type === 'income' 
                            ? 'bg-green-500/20 text-green-400'
                            : 'bg-red-500/20 text-red-400'
                        }`}>
                          {transaction.type === 'income' ? 'Ingreso' : 'Gasto'}
                        </span>
                      </td>
                      <td className="py-3 text-sm">{(transaction as Transaction & { category_name?: string }).category_name || 'Sin categoría'}</td>
                      <td className="py-3 text-sm text-gray-600">{transaction.description || '-'}</td>
                      <td className={`py-3 text-sm text-right font-semibold ${
                        transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {transaction.type === 'income' ? '+' : '-'} {formatCurrency(parseFloat(transaction.amount))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

interface StatCardProps {
  title: string;
  value: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  trend?: 'up' | 'down';
  color?: 'green' | 'red' | 'blue';
}

function StatCard({ title, value, description, icon: Icon, color = 'blue' }: StatCardProps) {
  const trendColors = {
    green: { bg: 'bg-green-500/10', text: 'text-green-400', icon: 'text-green-400' },
    red: { bg: 'bg-red-500/10', text: 'text-red-400', icon: 'text-red-400' },
    blue: { bg: 'bg-blue-500/10', text: 'text-blue-400', icon: 'text-blue-400' },
  };

  const colors = trendColors[color];

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="pt-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{title}</p>
            <p className={`text-xl font-bold mt-1 ${colors.text}`}>{value}</p>
            <p className="text-xs text-gray-400 mt-1">{description}</p>
          </div>
          <div className={`p-2.5 rounded-xl ${colors.bg}`}>
            <Icon className={`h-5 w-5 ${colors.icon}`} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
