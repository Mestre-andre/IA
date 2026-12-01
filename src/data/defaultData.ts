import { ExpenseItem, InvestmentMonth, PayrollConfig } from '../types/finance';

export const initialPayroll: PayrollConfig = {
  grossSalary: 0,
  inssDiscount: 0,
  mealAllowanceDiscount: 0,
  otherDiscounts: 0,
  advanceAmount: 0,
  salaryPayDay: 5,
  advancePayDay: 20,
};

export const initialExpenses: ExpenseItem[] = [];

export const initialInvestments: InvestmentMonth[] = [];

export const defaultCategories = [
  'Financeiro / Cartão',
  'Moradia',
  'Moradia / Contas',
  'Educação / Faculdade',
  'Transporte / Moto',
  'Celular / Parcelas',
  'Empréstimo / Parcela',
  'Cartão / Vestuário',
  'Serviço / Vestuário',
  'Saúde & Bem-Estar',
  'Assinaturas & Conexão',
  'Alimentação',
  'Compras Online',
  'Outros',
];
