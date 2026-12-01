export type PaymentCycle = 'salary' | 'advance'; // 'salary' = 5º dia útil, 'advance' = Adiantamento dia 20

export type ExpenseStatus = 'pending' | 'paid';

export interface ExpenseItem {
  id: string;
  cycle: PaymentCycle;
  date: string; // ex: "12/03"
  monthRef?: number; // 1..12
  yearRef?: number; // ex: 2026
  description: string;
  category: string;
  amount: number;
  paidAmount?: number;
  status: ExpenseStatus;
  isPrincipal: boolean;
  installmentCurrent?: number;
  installmentTotal?: number;
  notes?: string;
}

export interface PayrollConfig {
  grossSalary: number;
  inssDiscount: number;
  mealAllowanceDiscount: number;
  otherDiscounts: number;
  advanceAmount: number;
  salaryPayDay: number;
  advancePayDay: number;
}

export interface InvestmentMonth {
  id: string;
  yearRef?: number;
  monthNumber?: number;
  monthLabel: string; // ex: "04/2026"
  targetContribution: number;
  realContribution: number;
  estimatedReturnRate: number;
  accumulatedBalance: number;
  status: 'pending' | 'completed';
}

export interface MonthData {
  monthKey: string;
  monthName: string;
  payroll: PayrollConfig;
  expenses: ExpenseItem[];
}
