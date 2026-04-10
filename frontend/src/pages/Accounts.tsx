import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Plus, Wallet, PiggyBank, Banknote, CreditCard, TrendingUp, MoreHorizontal, Edit, Trash2, ArrowRightLeft, AlertTriangle } from 'lucide-react';
import { useAccounts, useAccountSummary, useDeleteAccount, useTransferFunds } from '@/hooks/useAccounts';
import type { Account } from '@/types';

const ACCOUNT_TYPE_ICONS: Record<string, React.ReactNode> = {
  checking: <Wallet className="h-6 w-6" />,
  savings: <PiggyBank className="h-6 w-6" />,
  cash: <Banknote className="h-6 w-6" />,
  credit_card: <CreditCard className="h-6 w-6" />,
  investment: <TrendingUp className="h-6 w-6" />,
  other: <MoreHorizontal className="h-6 w-6" />,
};

const ACCOUNT_TYPE_LABELS: Record<string, string> = {
  checking: 'Cuenta Corriente',
  savings: 'Cuenta de Ahorro',
  cash: 'Efectivo',
  credit_card: 'Tarjeta de Crédito',
  investment: 'Inversión',
  other: 'Otro',
};

export function AccountsPage() {
  const navigate = useNavigate();
  const { data: accounts, isLoading, refetch } = useAccounts({ active: true });
  const { data: summary } = useAccountSummary();
  const deleteAccount = useDeleteAccount();
  const transferFunds = useTransferFunds();

  // Delete confirmation modal state
  const [deleteModal, setDeleteModal] = useState<{
    show: boolean;
    account: Account | null;
  }>({ show: false, account: null });

  // Transfer modal state
  const [transferModal, setTransferModal] = useState<{
    show: boolean;
    sourceAccountId: number | null;
  }>({ show: false, sourceAccountId: null });
  const [transferForm, setTransferForm] = useState({
    target_account: 0,
    amount: '',
    description: '',
  });

  const handleDeleteClick = (account: Account, e: React.MouseEvent) => {
    e.stopPropagation();
    if (account.type === 'credit_card') {
      // Show custom modal with CC-specific warning
      setDeleteModal({ show: true, account });
    } else {
      if (confirm('¿Estás seguro de eliminar esta cuenta? Esta acción no se puede deshacer.')) {
        deleteAccount.mutate(account.id);
      }
    }
  };

  const confirmDeleteCC = () => {
    if (!deleteModal.account) return;
    deleteAccount.mutate(deleteModal.account.id, {
      onSuccess: () => setDeleteModal({ show: false, account: null }),
    });
  };

  const openTransferModal = (accountId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setTransferModal({ show: true, sourceAccountId: accountId });
    setTransferForm({ target_account: 0, amount: '', description: '' });
  };

  const handleTransfer = () => {
    if (!transferModal.sourceAccountId || !transferForm.target_account || !transferForm.amount) return;

    const amount = parseFloat(transferForm.amount);

    transferFunds.mutate({
      sourceAccountId: transferModal.sourceAccountId,
      data: {
        target_account: transferForm.target_account,
        amount,
        description: transferForm.description || undefined,
        date: new Date().toISOString().split('T')[0],
      },
    }, {
      onSuccess: () => {
        setTransferModal({ show: false, sourceAccountId: null });
        refetch();
      },
    });
  };

  const sourceAccount = accounts?.find(a => a.id === transferModal.sourceAccountId);
  const availableAccounts = accounts?.filter(a => a.id !== transferModal.sourceAccountId && a.currency === sourceAccount?.currency) || [];
  const hasInsufficientFunds = sourceAccount && parseFloat(transferForm.amount) > parseFloat(sourceAccount.balance);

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
    const symbol = currency === 'USD' ? '$' : currency === 'MXN' ? 'MXN$' : 'Q';
    return `${symbol}${num.toLocaleString('es-AR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const getAccountIcon = (type: string) => {
    return ACCOUNT_TYPE_ICONS[type] || <Wallet className="h-6 w-6" />;
  };

  const totalBalance = summary?.available?.total 
    ? formatCurrency(summary.available.total)
    : 'Q0.00';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Cuentas</h1>
          <p className="text-muted-foreground">
            {(summary?.available_count || 0) + (summary?.credit_count || 0)} cuentas · Total: {totalBalance}
          </p>
        </div>
        <Button onClick={() => navigate('/accounts/new')}>
          <Plus className="h-4 w-4 mr-2" />
          Nueva Cuenta
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Dinero Disponible</p>
                <p className="text-2xl font-bold text-primary">{summary ? formatCurrency(summary.available?.total) : 'Q0.00'}</p>
              </div>
              <Wallet className="h-8 w-8 text-primary/50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Cuentas Corrientes</p>
                <p className="text-xl font-bold">{summary ? formatCurrency(summary.available?.checking) : 'Q0.00'}</p>
              </div>
              <Wallet className="h-8 w-8 text-blue-500/50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Ahorros</p>
                <p className="text-xl font-bold">{summary ? formatCurrency(summary.available?.savings) : 'Q0.00'}</p>
              </div>
              <PiggyBank className="h-8 w-8 text-green-500/50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Crédito Disponible</p>
                <p className="text-xl font-bold">{summary ? formatCurrency(summary.credit?.total) : 'Q0.00'}</p>
              </div>
              <CreditCard className="h-8 w-8 text-purple-500/50" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Accounts List */}
      <Card>
        <CardHeader>
          <CardTitle>Mis Cuentas</CardTitle>
          <CardDescription>Administrá tus cuentas bancarias y efectivo</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : accounts?.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Wallet className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>No tenés cuentas registradas</p>
              <Button
                variant="link"
                onClick={() => navigate('/accounts/new')}
              >
                Creá tu primera cuenta
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {accounts?.map((account) => (
                <Card
                  key={account.id}
                  className="hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => navigate(`/accounts/${account.id}`)}
                >
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between mb-4">
                      <div 
                        className="p-3 rounded-full"
                        style={{ backgroundColor: account.color + '20', color: account.color }}
                      >
                        {getAccountIcon(account.type)}
                      </div>
                      <span className="text-xs px-2 py-1 rounded-full bg-slate-700 text-slate-200">
                        {ACCOUNT_TYPE_LABELS[account.type]}
                      </span>
                    </div>
                    <h3 className="font-semibold text-lg mb-1">{account.name}</h3>
                    {account.institution && (
                      <p className="text-sm text-muted-foreground mb-3">{account.institution}</p>
                    )}
                    <div className="text-right">
                      <p className={`text-2xl font-bold ${
                        parseFloat(String(account.balance)) >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {formatCurrency(account.balance, account.currency)}
                      </p>
                      <p className="text-xs text-muted-foreground">Saldo actual</p>
                    </div>
                    
                    {/* Actions */}
                    <div className="flex gap-2 mt-4 pt-4 border-t">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => openTransferModal(account.id, e)}
                      >
                        <ArrowRightLeft className="h-4 w-4 mr-1" />
                        Transferir
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/accounts/${account.id}/edit`);
                        }}
                      >
                        <Edit className="h-4 w-4 mr-1" />
                        Editar
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => handleDeleteClick(account, e)}
                      >
                        <Trash2 className="h-4 w-4 mr-1 text-red-500" />
                        <span className="text-red-500">Eliminar</span>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Delete CC Confirmation Modal */}
      {deleteModal.show && deleteModal.account && (() => {
        const acc = deleteModal.account;
        const creditLimit = parseFloat(String(acc.credit_limit || '0'));
        const balance = parseFloat(String(acc.balance || '0'));
        const consumed = Math.max(creditLimit - balance, 0);
        const hasConsumedDebt = consumed > 0;
        const symbol = acc.currency === 'USD' ? '$' : acc.currency === 'MXN' ? 'MXN$' : 'Q';

        return (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-md border-red-500/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-red-400">
                  <AlertTriangle className="h-5 w-5" />
                  Eliminar tarjeta de crédito
                </CardTitle>
                <CardDescription>
                  Esta acción eliminará la cuenta y toda su información asociada
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Warning about debt data */}
                <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg space-y-2">
                  <p className="text-sm font-semibold text-red-400 flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    Se perderá la siguiente información
                  </p>
                  <ul className="text-sm text-muted-foreground space-y-1 ml-6 list-disc">
                    <li>La deuda vinculada a esta tarjeta</li>
                    <li>Todo el historial de pagos registrados</li>
                    <li>El historial de transacciones de la cuenta</li>
                  </ul>
                </div>

                {/* Consumed balance warning */}
                {hasConsumedDebt && (
                  <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-lg">
                    <p className="text-sm font-semibold text-amber-400 flex items-center gap-2 mb-1">
                      <AlertTriangle className="h-4 w-4 shrink-0" />
                      Tenés saldo consumido sin pagar
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Esta tarjeta tiene{' '}
                      <span className="font-bold text-amber-400">
                        {symbol}{consumed.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                      </span>{' '}
                      de saldo consumido. ¿Ya respaldaste esta información antes de continuar?
                    </p>
                  </div>
                )}

                <p className="text-sm text-muted-foreground">
                  ¿Confirmás que querés eliminar <span className="font-semibold text-foreground">{acc.name}</span> y toda su información?
                  Esta acción <span className="font-semibold text-red-400">no se puede deshacer</span>.
                </p>

                <div className="flex gap-3 pt-2">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => setDeleteModal({ show: false, account: null })}
                    disabled={deleteAccount.isPending}
                  >
                    Cancelar
                  </Button>
                  <Button
                    variant="destructive"
                    className="flex-1"
                    onClick={confirmDeleteCC}
                    disabled={deleteAccount.isPending}
                  >
                    {deleteAccount.isPending ? (
                      <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Eliminando...</>
                    ) : (
                      'Sí, eliminar todo'
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        );
      })()}

      {/* Transfer Modal */}
      {transferModal.show && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ArrowRightLeft className="h-5 w-5" />
                Transferir desde {sourceAccount?.name}
              </CardTitle>
              <CardDescription>
                Selecciona la cuenta destino y el monto a transferir
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Cuenta destino</Label>
                <select
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  value={transferForm.target_account}
                  onChange={(e) => setTransferForm({ ...transferForm, target_account: parseInt(e.target.value) })}
                >
                  <option value={0}>Seleccionar cuenta...</option>
                  {availableAccounts.map(acc => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name} - {formatCurrency(acc.balance, acc.currency)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label>Monto</Label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={transferForm.amount}
                  onChange={(e) => setTransferForm({ ...transferForm, amount: e.target.value })}
                />
                <p className="text-xs text-muted-foreground">
                  Disponible: {formatCurrency(sourceAccount?.balance, sourceAccount?.currency)}
                </p>
                {hasInsufficientFunds && (
                  <p className="text-sm text-red-500">Saldo insuficiente</p>
                )}
              </div>
              <div className="space-y-2">
                <Label>Descripción (opcional)</Label>
                <Input
                  placeholder="ej: Transferencia de ahorro"
                  value={transferForm.description}
                  onChange={(e) => setTransferForm({ ...transferForm, description: e.target.value })}
                />
              </div>
              <div className="flex gap-4 pt-4">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setTransferModal({ show: false, sourceAccountId: null })}
                >
                  Cancelar
                </Button>
                <Button
                  className="flex-1 bg-blue-600 hover:bg-blue-700"
                  disabled={!transferForm.target_account || !transferForm.amount || hasInsufficientFunds}
                  onClick={handleTransfer}
                >
                  Transferir
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
