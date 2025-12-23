
import { MonthData } from './types';

export const MOCK_YEARS: any[] = [];

export const MOCK_MONTHS: MonthData[] = [];

export const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};
