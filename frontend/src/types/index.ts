// API Types

export interface User {
  id: number;
  email: string;
  username: string;
  first_name?: string;
  last_name?: string;
  tenant_id: number;
  role: 'admin' | 'member';
}

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  password_confirm: string;
  first_name?: string;
  last_name?: string;
}

export interface ApiError {
  detail?: string;
  message?: string;
  [key: string]: unknown;
}

// Transaction Types
export interface Category {
  id: number;
  name: string;
  type: 'income' | 'expense';
  icon: string;
  color: string;
  is_system: boolean;
  created_at: string;
}

export interface Transaction {
  id: number;
  type: 'income' | 'expense';
  amount: string;
  currency: 'GTQ' | 'USD' | 'MXN';
  currency_display: string;
  category: number;
  category_name: string;
  account: number | null;
  account_name: string | null;
  description: string;
  date: string;
  tags: string[];
  created_at: string;
}

export interface TransactionSummary {
  total_income: number;
  total_expense: number;
  balance: number;
  by_category: Array<{
    category__name: string;
    type: string;
    total: number;
  }>;
}

// Debt Types
export interface Debt {
  id: number;
  creditor_name: string;
  debt_type: 'credit_card' | 'personal_loan' | 'mortgage' | 'auto_loan' | 'student_loan' | 'other';
  debt_type_display: string;
  original_amount: string;
  remaining_amount: string;
  interest_rate: string;
  minimum_payment: string | null;
  monthly_payment: string | null;
  due_day: number;
  start_date: string | null;
  end_date: string | null;
  status: 'active' | 'paid' | 'overdue';
  notes: string;
  progress_percentage: number;
  total_interest_paid: string;
  total_principal_paid: string;
  linked_account: number | null;
  linked_account_id: number | null;
  calculated_total: number | null;
  available_credit: number | null;
  payments: DebtPayment[];
  created_at: string;
}

export interface DebtPayment {
  id: number;
  amount: string;
  principal_amount: string;
  interest_amount: string;
  payment_type: 'minimum' | 'partial' | 'full';
  payment_type_display: string;
  is_minimum_payment: boolean;
  payment_date: string;
  notes: string;
  created_at: string;
}

// Goal Types
export interface Goal {
  id: number;
  name: string;
  target_amount: string;
  current_amount: string;
  remaining_amount: number;
  deadline: string | null;
  category: 'emergency' | 'vacations' | 'purchase' | 'retirement' | 'investment' | 'other';
  status: 'active' | 'completed' | 'paused';
  notes: string;
  progress_percentage: number;
  days_remaining: number | null;
  contributions: GoalContribution[];
  created_at: string;
}

export interface GoalContribution {
  id: number;
  amount: string;
  contribution_date: string;
  notes: string;
  created_at: string;
}

// Evaluation Types
export interface PurchaseEvaluation {
  id: number;
  item_name: string;
  price: string;
  is_necessary: boolean;
  is_planned: boolean;
  urgency: 'low' | 'medium' | 'high';
  urgency_display: string;
  recommendation: 'yes' | 'maybe' | 'no';
  recommendation_display: string;
  impact_analysis: string;
  suggestion: string;
  created_at: string;
}

export interface EvaluatePurchaseRequest {
  item_name: string;
  price: number;
  is_necessary?: boolean;
  is_planned?: boolean;
  urgency?: 'low' | 'medium' | 'high';
}

// Notification Types
export interface Notification {
  id: number;
  type: 'debt_reminder' | 'goal_progress' | 'budget_alert' | 'system';
  title: string;
  message: string;
  is_read: boolean;
  sent_push: boolean;
  sent_telegram: boolean;
  created_at: string;
}

// Account Types
export interface Account {
  id: number;
  name: string;
  type: 'checking' | 'savings' | 'cash' | 'credit_card' | 'investment' | 'other';
  type_display: string;
  currency: 'GTQ' | 'USD' | 'MXN';
  currency_display: string;
  balance: string;
  initial_balance: string;
  credit_limit: string;
  color: string;
  icon: string;
  institution: string;
  is_active: boolean;
  include_in_total: boolean;
  transactions: AccountTransaction[];
  created_at: string;
  updated_at: string;
}

export interface AccountTransaction {
  id: number;
  account: number;
  transaction_type: 'deposit' | 'withdrawal' | 'transfer_in' | 'transfer_out' | 'adjustment';
  transaction_type_display: string;
  amount: string;
  description: string;
  date: string;
  created_at: string;
}

export interface AccountSummary {
  available: {
    total: number;
    checking: number;
    savings: number;
    cash: number;
    investment: number;
  };
  credit: {
    total: number;
    credit_card: number;
  };
  account_count: number;
  available_count: number;
  credit_count: number;
}

// Asset Types
export interface Asset {
  id: number;
  name: string;
  asset_type: 'property' | 'vehicle' | 'investment' | 'crypto' | 'gold' | 'jewelry' | 'collectible' | 'other';
  asset_type_display: string;
  description: string;
  purchase_value: string;
  current_value: string;
  currency: 'GTQ' | 'USD' | 'MXN';
  currency_display: string;
  purchase_date: string | null;
  location: string;
  documentation: string;
  depreciation_rate: string;
  appreciation_rate: string;
  is_active: boolean;
  include_in_total: boolean;
  value_change: string;
  value_change_percentage: number;
  valuations: AssetValuation[];
  created_at: string;
  updated_at: string;
}

export interface AssetValuation {
  id: number;
  value: string;
  valuation_date: string;
  notes: string;
  created_at: string;
}

export interface AssetSummary {
  total_value: string;
  total_purchase_value: string;
  total_gain_loss: string;
  asset_count: number;
  by_type: Record<string, { count: number; total: number }>;
}

// Fixed Expense Types
export interface FixedExpense {
  id: number;
  name: string;
  category: 'electricity' | 'water' | 'gas' | 'internet' | 'phone' | 'mobile' | 'rent' | 'insurance' | 'subscription' | 'membership' | 'maintenance' | 'property_tax' | 'condo_fee' | 'childcare' | 'tuition' | 'pension' | 'other';
  category_display: string;
  amount: string;
  currency: 'GTQ' | 'USD' | 'MXN';
  frequency: 'weekly' | 'biweekly' | 'monthly' | 'quarterly' | 'semiannual' | 'yearly';
  frequency_display: string;
  due_day: number | null;
  start_date: string | null;
  end_date: string | null;
  is_active: boolean;
  auto_pay: boolean;
  provider: string;
  account_number: string;
  notes: string;
  annual_amount: string;
  monthly_amount: string;
  created_at: string;
  updated_at: string;
}

export interface FixedExpenseSummary {
  total_active: number;
  total_monthly: string;
  total_annual: string;
  by_category: Array<{
    category: string;
    category_display: string;
    count: number;
    monthly_total: string;
  }>;
}
