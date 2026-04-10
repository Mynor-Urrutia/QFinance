import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useTransactions, useDeleteTransaction } from '@/hooks/useTransactions';
import { Loader2, Plus, Trash2, Edit, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import type { Transaction } from '@/types';

const CURRENCY_SYMBOLS: Record<string, string> = {
  GTQ: 'Q',
  USD: '$',
  MXN: 'MXN$',
};

const formatCurrencyWithSymbol = (value: string | number | null | undefined, currency: string = 'GTQ') => {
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

export function TransactionsPage() {
  const navigate = useNavigate();
  const [filters, setFilters] = useState<{
    type?: 'income' | 'expense';
    category?: number;
    date_from?: string;
    date_to?: string;
  }>({});

  const { data, isLoading } = useTransactions(filters);
  const deleteTransaction = useDeleteTransaction();

  const transactions: Transaction[] = Array.isArray(data) ? data : ((data as unknown as { results?: Transaction[] })?.results || []);
  const totalCount = transactions.length;

  const handleDelete = (id: number) => {
    if (confirm('¿Estás seguro de eliminar esta transacción?')) {
      deleteTransaction.mutate(id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Transacciones</h1>
          <p className="text-muted-foreground">{totalCount} transacciones registradas</p>
        </div>
        <Button onClick={() => navigate('/transactions/new')}>
          <Plus className="h-4 w-4 mr-2" />
          Nueva Transacción
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap gap-4">
            <div className="w-40">
              <Select
                value={filters.type || 'all'}
                onValueChange={(value) => setFilters({ ...filters, type: value === 'all' ? undefined : value as 'income' | 'expense' })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="income">Ingresos</SelectItem>
                  <SelectItem value="expense">Gastos</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="w-40">
              <Input
                type="date"
                placeholder="Desde"
                value={filters.date_from || ''}
                onChange={(e) => setFilters({ ...filters, date_from: e.target.value || undefined })}
              />
            </div>

            <div className="w-40">
              <Input
                type="date"
                placeholder="Hasta"
                value={filters.date_to || ''}
                onChange={(e) => setFilters({ ...filters, date_to: e.target.value || undefined })}
              />
            </div>

            <Button
              variant="outline"
              onClick={() => setFilters({})}
            >
              Limpiar filtros
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Transactions List */}
      <Card>
        <CardHeader>
          <CardTitle>Lista de Transacciones</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : transactions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p>No hay transacciones que mostrar</p>
              <Button
                variant="link"
                onClick={() => navigate('/transactions/new')}
              >
                Agregá tu primera transacción
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              {transactions.map((transaction: Transaction) => (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-slate-800/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-full ${
                      transaction.type === 'income' 
                        ? 'bg-green-500/20 text-green-400'
                        : 'bg-red-500/20 text-red-400'
                    }`}>
                      {transaction.type === 'income' ? (
                        <ArrowUpRight className="h-5 w-5" />
                      ) : (
                        <ArrowDownRight className="h-5 w-5" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium">
                        {transaction.category_name || 'Sin categoría'}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {transaction.description || 'Sin descripción'}
                      </p>
                      {transaction.account_name && (
                        <p className="text-xs text-blue-600">
                          💳 {transaction.account_name}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className={`font-semibold ${
                        transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {transaction.type === 'income' ? '+' : '-'} {formatCurrencyWithSymbol(transaction.amount, transaction.currency)}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(transaction.date), "d 'de' MMMM", { locale: es })}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => navigate(`/transactions/${transaction.id}/edit`)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(transaction.id)}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
