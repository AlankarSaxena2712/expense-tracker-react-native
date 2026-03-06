import { Category } from '../types';

export const DEFAULT_EXPENSE_CATEGORIES: Category[] = [
  { id: '1', name: 'Food', icon: 'restaurant', color: '#FF6B6B', type: 'expense' },
  { id: '2', name: 'Transport', icon: 'directions-car', color: '#4ECDC4', type: 'expense' },
  { id: '3', name: 'Shopping', icon: 'shopping-bag', color: '#FFE66D', type: 'expense' },
  { id: '4', name: 'Bills', icon: 'receipt', color: '#A8E6CF', type: 'expense' },
  { id: '5', name: 'Entertainment', icon: 'movie', color: '#FF8A5C', type: 'expense' },
  { id: '6', name: 'Health', icon: 'local-hospital', color: '#6C5CE7', type: 'expense' },
  { id: '7', name: 'Education', icon: 'school', color: '#0984E3', type: 'expense' },
  { id: '8', name: 'Other', icon: 'more-horiz', color: '#636E72', type: 'expense' },
];

export const DEFAULT_INCOME_CATEGORIES: Category[] = [
  { id: '9', name: 'Salary', icon: 'account-balance-wallet', color: '#10B981', type: 'income' },
  { id: '10', name: 'Freelance', icon: 'laptop', color: '#3B82F6', type: 'income' },
  { id: '11', name: 'Investment', icon: 'trending-up', color: '#8B5CF6', type: 'income' },
  { id: '12', name: 'Gift', icon: 'card-giftcard', color: '#EC4899', type: 'income' },
  { id: '13', name: 'Other', icon: 'attach-money', color: '#6B7280', type: 'income' },
];

export const ALL_CATEGORIES = [...DEFAULT_EXPENSE_CATEGORIES, ...DEFAULT_INCOME_CATEGORIES];

export const CURRENCIES = [
  { label: 'USD ($)', value: 'USD', symbol: '$' },
  { label: 'EUR (€)', value: 'EUR', symbol: '€' },
  { label: 'GBP (£)', value: 'GBP', symbol: '£' },
  { label: 'INR (₹)', value: 'INR', symbol: '₹' },
  { label: 'JPY (¥)', value: 'JPY', symbol: '¥' },
  { label: 'CAD ($)', value: 'CAD', symbol: '$' },
  { label: 'AUD ($)', value: 'AUD', symbol: '$' },
];

export const getCurrencySymbol = (currencyCode: string): string => {
  const currency = CURRENCIES.find((c) => c.value === currencyCode);
  return currency?.symbol || '$';
};
