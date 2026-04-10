import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, ArrowLeft, ArrowRightLeft, Wallet, PiggyBank, Banknote, CreditCard, TrendingUp, MoreHorizontal, ArrowUpRight, ArrowDownRight, DollarSign, CheckCircle2, Building2, Landmark } from 'lucide-react';
import { useAccount, useAccounts, useTransferFunds, usePayCard } from '@/hooks/useAccounts';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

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

const CURRENCY_SYMBOLS: Record<string, string> = {
  GTQ: 'Q',
  USD: '$',
  MXN: 'MXN$',
};

const TRANSACTION_TYPE_LABELS: Record<string, string> = {
  deposit: 'Depósito',
  withdrawal: 'Retiro',
  transfer_in: 'Transferencia Recibida',
  transfer_out: 'Transferencia Enviada',
  adjustment: 'Ajuste',
};

interface TransferFormData {
  target_account: number;
  amount: string;
  description: string;
}

export function AccountDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const accountId = parseInt(id || '0');
  
  const { data: account, isLoading, refetch } = useAccount(accountId);
  const { data: allAccounts } = useAccounts({ active: true });
  const transferFunds = useTransferFunds();
  const payCard = usePayCard();

  const [showTransfer, setShowTransfer] = useState(false);
  const [transferForm, setTransferForm] = useState<TransferFormData>({
    target_account: 0,
    amount: '',
    description: '',
  });
  const [showPayCard, setShowPayCard] = useState(false);
  const [payCardForm, setPayCardForm] = useState({
    amount: '',
    payment_date: new Date().toISOString().split('T')[0],
    payment_method: 'bank_agency' as 'account' | 'bank_agency',
    source_account_id: '',
    bank_receipt: '',
    notes: '',
  });

  const formatCurrency = (value: string | number | null | undefined, currency: string = 'GTQ') => {
    if (value === null || value === undefined || value === '') {
      return 'Q0.00';
    }
    const num = typeof value === 'number' ? value : parseFloat(String(value));
    if (isNaN(num)) {
      return 'Q0.00';
    }
    const symbol = CURRENCY_SYMBOLS[currency] || 'Q';
    return `${symbol}${num.toLocaleString('es-AR', { minimumFractionDigits: 2 })}`;
  };

  const getAccountIcon = (type: string) => {
    return ACCOUNT_TYPE_ICONS[type] || <Wallet className="h-6 w-6" />;
  };

  // Accounts for transfer: same currency, not current
  const availableAccounts = allAccounts?.filter(a => a.id !== accountId && a.currency === account?.currency) || [];
  // Accounts eligible to pay CC: not credit cards, same currency, not current account
  const paySourceAccounts = allAccounts?.filter(
    a => a.id !== accountId && a.type !== 'credit_card' && a.currency === account?.currency
  ) || [];

  const handleTransfer = () => {
    const amount = parseFloat(transferForm.amount);
    if (!transferForm.target_account || amount <= 0 || amount > parseFloat(account?.balance || '0')) {
      return;
    }

    transferFunds.mutate({
      sourceAccountId: accountId,
      data: {
        target_account: transferForm.target_account,
        amount,
        description: transferForm.description || undefined,
        date: new Date().toISOString().split('T')[0],
      },
    }, {
      onSuccess: () => {
        setShowTransfer(false);
        setTransferForm({ target_account: 0, amount: '', description: '' });
        refetch();
      },
    });
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!account) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Cuenta no encontrada</p>
        <Button variant="link" onClick={() => navigate('/accounts')}>
          Volver a cuentas
        </Button>
      </div>
    );
  }

  const hasInsufficientFunds = parseFloat(transferForm.amount) > parseFloat(account.balance);

  const creditLimit = parseFloat(String(account.credit_limit || '0'));
  const availableBalance = parseFloat(String(account.balance || '0'));
  const consumed = Math.max(creditLimit - availableBalance, 0);
  const usedPercent = creditLimit > 0 ? Math.min((consumed / creditLimit) * 100, 100) : 0;

  const handlePayCard = () => {
    const amount = parseFloat(payCardForm.amount);
    if (!amount || amount <= 0) return;
    if (payCardForm.payment_method === 'account' && !payCardForm.source_account_id) return;

    payCard.mutate({
      accountId,
      data: {
        amount,
        payment_date: payCardForm.payment_date,
        payment_method: payCardForm.payment_method,
        source_account_id: payCardForm.source_account_id ? parseInt(payCardForm.source_account_id) : undefined,
        bank_receipt: payCardForm.bank_receipt || undefined,
        notes: payCardForm.notes || undefined,
      },
    }, {
      onSuccess: () => {
        setShowPayCard(false);
        setPayCardForm({
          amount: '',
          payment_date: new Date().toISOString().split('T')[0],
          payment_method: 'bank_agency',
          source_account_id: '',
          bank_receipt: '',
          notes: '',
        });
        refetch();
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" onClick={() => navigate('/accounts')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Volver
        </Button>
      </div>

      {/* Account Info */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Main Card */}
        <Card className="md:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div 
                  className="p-4 rounded-full"
                  style={{ backgroundColor: account.color + '20', color: account.color }}
                >
                  {getAccountIcon(account.type)}
                </div>
                <div>
                  <CardTitle className="text-2xl">{account.name}</CardTitle>
                  <CardDescription>{account.institution || 'Sin institución'}</CardDescription>
                </div>
              </div>
              <span className="text-sm px-3 py-1 rounded-full bg-slate-700 text-slate-200">
                {ACCOUNT_TYPE_LABELS[account.type]}
              </span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <p className="text-sm text-muted-foreground mb-2">Saldo Actual</p>
              <p className={`text-5xl font-bold ${
                parseFloat(String(account.balance)) >= 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                {formatCurrency(account.balance, account.currency)}
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                {account.currency === 'GTQ' ? 'Quetzal' : account.currency === 'USD' ? 'Dólar' : 'Peso Mexicano'}
              </p>
            </div>

            {/* Quick Actions */}
            <div className="flex gap-4 mt-6 pt-6 border-t">
              <Button 
                className="flex-1 bg-blue-600 hover:bg-blue-700"
                onClick={() => setShowTransfer(!showTransfer)}
              >
                <ArrowRightLeft className="h-4 w-4 mr-2" />
                Transferir
              </Button>
              <Button 
                variant="outline"
                className="flex-1"
                onClick={() => navigate(`/accounts/${accountId}/edit`)}
              >
                Editar Cuenta
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Info Card */}
        <Card>
          <CardHeader>
            <CardTitle>Información</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Saldo Inicial</span>
              <span className="font-medium">{formatCurrency(account.initial_balance, account.currency)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Moneda</span>
              <span className="font-medium">{account.currency}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Estado</span>
              <span className={`font-medium ${account.is_active ? 'text-green-600' : 'text-red-600'}`}>
                {account.is_active ? 'Activa' : 'Inactiva'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Incluir en Total</span>
              <span className="font-medium">{account.include_in_total ? 'Sí' : 'No'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Creada</span>
              <span className="font-medium">
                {account.created_at ? format(new Date(account.created_at), "d MMM yyyy", { locale: es }) : '-'}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Transfer Form */}
      {showTransfer && (
        <Card className="border-blue-500/30 bg-blue-500/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ArrowRightLeft className="h-5 w-5" />
              Transferir a otra cuenta
            </CardTitle>
            <CardDescription>
              Envía dinero a otra cuenta de tu mismo tipo de moneda
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                  Disponible: {formatCurrency(account.balance, account.currency)}
                </p>
              </div>
              <div className="space-y-2">
                <Label>Descripción (opcional)</Label>
                <Input
                  placeholder="ej: Pago услуги"
                  value={transferForm.description}
                  onChange={(e) => setTransferForm({ ...transferForm, description: e.target.value })}
                />
              </div>
            </div>
            {hasInsufficientFunds && (
              <p className="text-sm text-red-600 mt-2">⚠️ Saldo insuficiente para esta transferencia</p>
            )}
            <div className="flex gap-4 mt-4">
              <Button variant="outline" onClick={() => setShowTransfer(false)}>
                Cancelar
              </Button>
              <Button 
                className="bg-blue-600 hover:bg-blue-700"
                disabled={!transferForm.target_account || !transferForm.amount || hasInsufficientFunds}
                onClick={handleTransfer}
              >
                <ArrowRightLeft className="h-4 w-4 mr-2" />
                Confirmar Transferencia
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Credit Card Section — only for credit_card accounts */}
      {account.type === 'credit_card' && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Saldo de la Tarjeta</CardTitle>
              <CardDescription>
                {usedPercent.toFixed(0)}% del límite utilizado
              </CardDescription>
            </div>
            {consumed > 0 && (
              <Button
                size="sm"
                className="bg-green-600 hover:bg-green-700"
                onClick={() => {
                  setShowPayCard(!showPayCard);
                  if (!showPayCard) {
                    setPayCardForm(f => ({ ...f, amount: consumed.toFixed(2) }));
                  }
                }}
              >
                <DollarSign className="h-4 w-4 mr-1" />
                Pagar Tarjeta
              </Button>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Summary */}
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="p-3 bg-slate-800/50 rounded-lg">
                <p className="text-xs text-muted-foreground">Límite</p>
                <p className="text-lg font-bold">{formatCurrency(account.credit_limit, account.currency)}</p>
              </div>
              <div className="p-3 bg-red-500/10 rounded-lg">
                <p className="text-xs text-muted-foreground">Consumido</p>
                <p className="text-lg font-bold text-red-400">{formatCurrency(consumed, account.currency)}</p>
              </div>
              <div className="p-3 bg-green-500/10 rounded-lg">
                <p className="text-xs text-muted-foreground">Disponible</p>
                <p className="text-lg font-bold text-green-400">{formatCurrency(account.balance, account.currency)}</p>
              </div>
            </div>

            {/* Progress bar */}
            <div>
              <div className="h-3 bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-red-500 transition-all"
                  style={{ width: `${usedPercent}%` }}
                />
              </div>
              <p className="text-xs text-right text-muted-foreground mt-1">
                {usedPercent.toFixed(0)}% usado
              </p>
            </div>

            {/* Pay Card Form */}
            {showPayCard && (
              <div className="border-2 border-green-500/30 rounded-lg bg-green-500/5 overflow-hidden">
                <div className="px-4 py-3 border-b border-green-500/20 bg-green-500/10">
                  <h4 className="font-semibold text-green-300">Registrar pago de tarjeta</h4>
                  <p className="text-xs text-green-400/70 mt-0.5">
                    Saldo a pagar: {formatCurrency(consumed, account.currency)}
                  </p>
                </div>

                <div className="p-4 space-y-4">
                  {/* Payment method selector */}
                  <div>
                    <Label className="text-sm mb-2 block">¿Cómo realizaste el pago?</Label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setPayCardForm(f => ({ ...f, payment_method: 'account', bank_receipt: '' }))}
                        className={`flex items-center gap-2 p-3 rounded-lg border text-sm font-medium transition-all ${
                          payCardForm.payment_method === 'account'
                            ? 'border-green-500/60 bg-green-500/15 text-green-300'
                            : 'border-slate-700 bg-slate-800/50 text-slate-400 hover:border-slate-600'
                        }`}
                      >
                        <Landmark className="h-4 w-4 flex-shrink-0" />
                        Desde una cuenta
                      </button>
                      <button
                        type="button"
                        onClick={() => setPayCardForm(f => ({ ...f, payment_method: 'bank_agency', source_account_id: '' }))}
                        className={`flex items-center gap-2 p-3 rounded-lg border text-sm font-medium transition-all ${
                          payCardForm.payment_method === 'bank_agency'
                            ? 'border-green-500/60 bg-green-500/15 text-green-300'
                            : 'border-slate-700 bg-slate-800/50 text-slate-400 hover:border-slate-600'
                        }`}
                      >
                        <Building2 className="h-4 w-4 flex-shrink-0" />
                        Pago en agencia
                      </button>
                    </div>
                  </div>

                  {/* Account selector */}
                  {payCardForm.payment_method === 'account' && (
                    <div>
                      <Label>Cuenta de origen *</Label>
                      <select
                        className="flex h-10 w-full mt-1 rounded-md border border-input bg-background px-3 py-2 text-sm"
                        value={payCardForm.source_account_id}
                        onChange={(e) => setPayCardForm(f => ({ ...f, source_account_id: e.target.value }))}
                      >
                        <option value="">Seleccioná la cuenta...</option>
                        {paySourceAccounts.map(acc => (
                          <option key={acc.id} value={acc.id}>
                            {acc.name} — {formatCurrency(acc.balance, acc.currency)}
                          </option>
                        ))}
                      </select>
                      {payCardForm.source_account_id && (() => {
                        const src = paySourceAccounts.find(a => a.id === parseInt(payCardForm.source_account_id));
                        const amt = parseFloat(payCardForm.amount || '0');
                        if (src && amt > parseFloat(String(src.balance))) {
                          return <p className="text-xs text-red-400 mt-1">⚠ Saldo insuficiente en esta cuenta</p>;
                        }
                        return null;
                      })()}
                    </div>
                  )}

                  {/* Bank receipt */}
                  {payCardForm.payment_method === 'bank_agency' && (
                    <div>
                      <Label>Número de boleta (opcional)</Label>
                      <Input
                        className="mt-1"
                        value={payCardForm.bank_receipt}
                        onChange={(e) => setPayCardForm(f => ({ ...f, bank_receipt: e.target.value }))}
                        placeholder="Ej: 00123456"
                      />
                    </div>
                  )}

                  {/* Amount + Date */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label>Monto a pagar *</Label>
                      <Input
                        className={`mt-1 ${
                          parseFloat(payCardForm.amount) > consumed
                            ? 'border-red-500 focus-visible:ring-red-500'
                            : ''
                        }`}
                        type="number"
                        step="0.01"
                        min="0.01"
                        max={consumed}
                        value={payCardForm.amount}
                        onChange={(e) => setPayCardForm(f => ({ ...f, amount: e.target.value }))}
                        placeholder="0.00"
                      />
                      {parseFloat(payCardForm.amount) > consumed ? (
                        <p className="text-xs text-red-400 mt-1">
                          ⚠ Máximo permitido: {formatCurrency(consumed, account.currency)}
                        </p>
                      ) : (
                        <p className="text-xs text-muted-foreground mt-1">
                          Saldo consumido: {formatCurrency(consumed, account.currency)}
                        </p>
                      )}
                    </div>
                    <div>
                      <Label>Fecha de pago *</Label>
                      <Input
                        className="mt-1"
                        type="date"
                        value={payCardForm.payment_date}
                        onChange={(e) => setPayCardForm(f => ({ ...f, payment_date: e.target.value }))}
                      />
                    </div>
                  </div>

                  {/* Notes */}
                  <div>
                    <Label>Notas (opcional)</Label>
                    <Input
                      className="mt-1"
                      value={payCardForm.notes}
                      onChange={(e) => setPayCardForm(f => ({ ...f, notes: e.target.value }))}
                      placeholder="Ej: Pago mensual"
                    />
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 pt-1">
                    <Button variant="outline" size="sm" onClick={() => setShowPayCard(false)}>
                      Cancelar
                    </Button>
                    <Button
                      size="sm"
                      className="flex-1 bg-green-600 hover:bg-green-700"
                      onClick={handlePayCard}
                      disabled={(() => {
                        if (!payCardForm.amount || parseFloat(payCardForm.amount) <= 0) return true;
                        if (parseFloat(payCardForm.amount) > consumed) return true;
                        if (payCardForm.payment_method === 'account') {
                          if (!payCardForm.source_account_id) return true;
                          const src = paySourceAccounts.find(a => a.id === parseInt(payCardForm.source_account_id));
                          if (src && parseFloat(payCardForm.amount) > parseFloat(String(src.balance))) return true;
                        }
                        return payCard.isPending;
                      })()}
                    >
                      {payCard.isPending ? (
                        <><Loader2 className="h-4 w-4 mr-1 animate-spin" />Guardando...</>
                      ) : (
                        <><CheckCircle2 className="h-4 w-4 mr-1" />Confirmar Pago</>
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {consumed === 0 && (
              <p className="text-center text-sm text-muted-foreground py-2">
                ✓ Sin saldo consumido
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Transactions History */}
      <Card>
        <CardHeader>
          <CardTitle>Historial de Transacciones</CardTitle>
          <CardDescription>Movimientos de esta cuenta</CardDescription>
        </CardHeader>
        <CardContent>
          {account.transactions && account.transactions.length > 0 ? (
            <div className="space-y-2">
              {account.transactions.map((tx: any) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-full ${
                      tx.transaction_type === 'deposit' || tx.transaction_type === 'transfer_in'
                        ? 'bg-green-500/20 text-green-400'
                        : tx.transaction_type === 'withdrawal' || tx.transaction_type === 'transfer_out'
                        ? 'bg-red-500/20 text-red-400'
                        : 'bg-blue-500/20 text-blue-400'
                    }`}>
                      {tx.transaction_type === 'deposit' || tx.transaction_type === 'transfer_in' ? (
                        <ArrowDownRight className="h-5 w-5" />
                      ) : (
                        <ArrowUpRight className="h-5 w-5" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium">{TRANSACTION_TYPE_LABELS[tx.transaction_type]}</p>
                      <p className="text-sm text-muted-foreground">{tx.description || 'Sin descripción'}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-semibold ${
                      tx.transaction_type === 'deposit' || tx.transaction_type === 'transfer_in'
                        ? 'text-green-600'
                        : 'text-red-600'
                    }`}>
                      {tx.transaction_type === 'deposit' || tx.transaction_type === 'transfer_in' ? '+' : '-'} 
                      {formatCurrency(tx.amount, account.currency)}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(tx.date), "d MMM yyyy", { locale: es })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Wallet className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>No hay transacciones registradas</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}