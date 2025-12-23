
export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  date: string;
  category: string;
  type: TransactionType;
  icon: string;
  iconColor: string;
}

export interface MonthData {
  id: string;
  monthName: string;
  year: number;
  income: number;
  expenses: number;
  status: 'open' | 'closed';
  transactions: Transaction[];
}

export interface YearSummary {
  year: number;
  totalIncome: number;
  totalExpenses: number;
  balance: number;
}
