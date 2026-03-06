export interface User {
  uid: string;
  email: string;
  displayName: string;
  currency: string;
  createdAt: Date;
}

export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  amount: number;
  type: TransactionType;
  category: string;
  note: string;
  date: Date;
  createdAt: Date;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  type: TransactionType;
}

export interface Budget {
  id: string;
  category: string;
  limit: number;
  month: string; // 'YYYY-MM'
  spent: number;
}

export interface MonthlyStats {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  categoryBreakdown: { category: string; amount: number; color: string }[];
}
