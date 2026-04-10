import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { ProtectedRoute, PublicRoute } from '@/components/ProtectedRoute';
import { LoginPage } from '@/pages/Login';
import { RegisterPage } from '@/pages/Register';
import { DashboardPage } from '@/pages/Dashboard';
import { TransactionsPage } from '@/pages/Transactions';
import { NewTransactionPage } from '@/pages/NewTransaction';
import { EditTransactionPage } from '@/pages/EditTransaction';
import { AccountsPage } from '@/pages/Accounts';
import { NewAccountPage } from '@/pages/NewAccount';
import { EditAccountPage } from '@/pages/EditAccount';
import { AssetsPage } from '@/pages/Assets';
import { NewAssetPage } from '@/pages/NewAsset';
import { EditAssetPage } from '@/pages/EditAsset';
import { DebtsPage } from '@/pages/Debts';
import { DebtDetailPage } from '@/pages/DebtDetail';
import { NewDebtPage } from '@/pages/NewDebt';
import { EditDebtPage } from '@/pages/EditDebt';
import { GoalsPage } from '@/pages/Goals';
import { GoalDetailPage } from '@/pages/GoalDetail';
import { NewGoalPage } from '@/pages/NewGoal';
import { EditGoalPage } from '@/pages/EditGoal';
import { FixedExpensesPage } from '@/pages/FixedExpenses';
import { NewFixedExpensePage } from '@/pages/NewFixedExpense';
import { EditFixedExpensePage } from '@/pages/EditFixedExpense';
import { EvaluatePurchasePage } from '@/pages/EvaluatePurchase';
import { EvaluationHistoryPage } from '@/pages/EvaluationHistory';
import { NotificationsPage } from '@/pages/Notifications';
import { AccountDetailPage } from '@/pages/AccountDetail';
import { MainLayout } from '@/pages/MainLayout';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 0, // Always refetch on mount — financial data must be fresh
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route
            path="/login"
            element={
              <PublicRoute>
                <LoginPage />
              </PublicRoute>
            }
          />
          <Route
            path="/register"
            element={
              <PublicRoute>
                <RegisterPage />
              </PublicRoute>
            }
          />

          {/* Protected routes with layout */}
          <Route
            element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/transactions" element={<TransactionsPage />} />
            <Route path="/transactions/new" element={<NewTransactionPage />} />
            <Route path="/transactions/new/:type" element={<NewTransactionPage />} />
            <Route path="/transactions/:id/edit" element={<EditTransactionPage />} />
            <Route path="/accounts" element={<AccountsPage />} />
            <Route path="/accounts/new" element={<NewAccountPage />} />
            <Route path="/accounts/:id" element={<AccountDetailPage />} />
            <Route path="/accounts/:id/edit" element={<EditAccountPage />} />
            <Route path="/bienes" element={<AssetsPage />} />
            <Route path="/bienes/new" element={<NewAssetPage />} />
            <Route path="/bienes/:id/edit" element={<EditAssetPage />} />
            <Route path="/debts" element={<DebtsPage />} />
            <Route path="/debts/new" element={<NewDebtPage />} />
            <Route path="/debts/:id" element={<DebtDetailPage />} />
            <Route path="/debts/:id/edit" element={<EditDebtPage />} />
            <Route path="/goals" element={<GoalsPage />} />
            <Route path="/goals/new" element={<NewGoalPage />} />
            <Route path="/goals/:id" element={<GoalDetailPage />} />
            <Route path="/goals/:id/edit" element={<EditGoalPage />} />
            <Route path="/fixed-expenses" element={<FixedExpensesPage />} />
            <Route path="/fixed-expenses/new" element={<NewFixedExpensePage />} />
            <Route path="/fixed-expenses/:id/edit" element={<EditFixedExpensePage />} />
            <Route path="/evaluate" element={<EvaluatePurchasePage />} />
            <Route path="/evaluations/history" element={<EvaluationHistoryPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
          </Route>

          {/* Redirects */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
          },
          success: {
            style: {
              background: '#22c55e',
            },
          },
          error: {
            style: {
              background: '#ef4444',
            },
          },
        }}
      />
    </QueryClientProvider>
  );
}

export default App;
