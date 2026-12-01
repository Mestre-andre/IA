import React, { useState } from 'react';
import { AnnualComparisonChart, MonthlyBreakdownEntry } from './AnnualComparisonChart';
import { DonutChart, DonutSegment } from './DonutChart';
import { ExpenseItem, InvestmentMonth, PayrollConfig } from '../types/finance';
import { formatCurrency } from '../utils/formatters';
import { ArrowRight } from 'lucide-react';

interface ExpensesSummaryDashboardProps {
  expenses: ExpenseItem[];
  payroll: PayrollConfig;
  monthlyBreakdown: Record<number, MonthlyBreakdownEntry>;
  investments: InvestmentMonth[];
  selectedMonthIndex: number;
  selectedYear: number;
  totals: {
    netSalary: number;
    salaryTotal: number;
    salaryPaid: number;
    salaryPending: number;
    salaryFree: number;
    advanceAmount: number;
    advanceTotal: number;
    advancePaid: number;
    advancePending: number;
    advanceFree: number;
    totalIncome: number;
    totalExpenses: number;
    totalPaid: number;
    totalPending: number;
    overallFree: number;
    totalInvested: number;
  };
  onSelectMonth: (monthIdx: number) => void;
  onOpenPayroll: () => void;
  onOpenNewTransaction: () => void;
  onNavigateToBills: () => void;
}

type DonutGrouping = 'category' | 'cycle' | 'status';

const CATEGORY_COLORS = [
  '#059669',
  '#2563EB',
  '#D97706',
  '#DC2626',
  '#7C3AED',
  '#0891B2',
  '#64748B',
];

export const ExpensesSummaryDashboard: React.FC<ExpensesSummaryDashboardProps> = ({
  expenses,
  payroll,
  monthlyBreakdown,
  investments,
  selectedMonthIndex,
  selectedYear,
  totals,
  onSelectMonth,
  onOpenPayroll,
  onOpenNewTransaction,
  onNavigateToBills,
}) => {
  const [hoveredCatIdx, setHoveredCatIdx] = useState<number | null>(null);
  const [grouping, setGrouping] = useState<DonutGrouping>('category');

  const groupedRows = (() => {
    if (grouping === 'cycle') {
      const salaryCount = expenses.filter((e) => e.cycle === 'salary').length;
      const advanceCount = expenses.filter((e) => e.cycle === 'advance').length;
      return [
        { label: '5º dia útil (Salário)', value: totals.salaryTotal, count: salaryCount, color: '#2563EB' },
        { label: 'Dia 20 (Adiantamento)', value: totals.advanceTotal, count: advanceCount, color: '#7C3AED' },
      ].filter((r) => r.value > 0 || r.count > 0);
    }

    if (grouping === 'status') {
      const paidCount = expenses.filter((e) => e.status === 'paid').length;
      const pendingCount = expenses.filter((e) => e.status === 'pending').length;
      return [
        { label: 'Contas pagas', value: totals.totalPaid, count: paidCount, color: '#059669' },
        { label: 'Contas pendentes', value: totals.totalPending, count: pendingCount, color: '#DC2626' },
      ].filter((r) => r.value > 0 || r.count > 0);
    }

    const categoryMap: Record<string, { total: number; count: number }> = {};
    expenses.forEach((e) => {
      const key = e.category || 'Outros';
      if (!categoryMap[key]) categoryMap[key] = { total: 0, count: 0 };
      categoryMap[key].total += e.amount;
      categoryMap[key].count += 1;
    });

    return Object.entries(categoryMap)
      .map(([label, data]) => ({ label, value: data.total, count: data.count }))
      .sort((a, b) => b.value - a.value)
      .map((cat, idx) => ({
        ...cat,
        color: CATEGORY_COLORS[idx % CATEGORY_COLORS.length],
      }));
  })();

  const donutSegments: DonutSegment[] = groupedRows.map((row) => ({
    label: row.label,
    value: row.value,
    color: row.color,
  }));

  const percentPaid = totals.totalExpenses > 0
    ? Math.round((totals.totalPaid / totals.totalExpenses) * 100)
    : 0;

  const totalDiscounts = payroll.inssDiscount + payroll.mealAllowanceDiscount + payroll.otherDiscounts;

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-white dark:bg-[#081329] rounded-xl border border-slate-200 dark:border-[#1a2c4e] divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-[#142544]">
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Saldo livre no mês
          </div>
          <div className={`text-2xl font-bold font-num mt-1.5 ${totals.overallFree >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
            {formatCurrency(totals.overallFree)}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-2 font-num">
            Receita {formatCurrency(totals.totalIncome)} · Gastos {formatCurrency(totals.totalExpenses)}
          </div>
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              5º dia útil (Salário)
            </span>
            <button
              onClick={onOpenPayroll}
              className="text-xs font-medium text-emerald-700 dark:text-sky-400 hover:underline cursor-pointer"
            >
              Editar holerite
            </button>
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white font-num mt-1.5">
            {formatCurrency(totals.salaryFree)}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-2 font-num">
            Líquido {formatCurrency(totals.netSalary)} · Contas {formatCurrency(totals.salaryTotal)}
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Dia 20 (Adiantamento)
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white font-num mt-1.5">
            {formatCurrency(totals.advanceFree)}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-2 font-num">
            Valor {formatCurrency(totals.advanceAmount)} · Contas {formatCurrency(totals.advanceTotal)}
          </div>
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Execução das contas
            </span>
            <span className="text-xs font-semibold font-num text-slate-700 dark:text-slate-300">
              {percentPaid}% pago
            </span>
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white font-num mt-1.5">
            {formatCurrency(totals.totalPending)}
          </div>
          <div className="w-full bg-slate-100 dark:bg-[#0b1933] h-1.5 rounded-full mt-2.5 overflow-hidden">
            <div
              className="bg-emerald-600 h-full transition-all duration-300"
              style={{ width: `${percentPaid}%` }}
            />
          </div>
        </div>
      </section>

      <AnnualComparisonChart
        currentNetSalary={totals.netSalary}
        currentAdvance={totals.advanceAmount}
        currentExpenses={totals.totalExpenses}
        monthlyBreakdown={monthlyBreakdown}
        investments={investments}
        selectedMonthIndex={selectedMonthIndex}
        selectedYear={selectedYear}
        onSelectMonth={onSelectMonth}
        onOpenPayroll={onOpenPayroll}
        onOpenNewTransaction={onOpenNewTransaction}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <section className="bg-white dark:bg-[#081329] rounded-xl border border-slate-200 dark:border-[#1a2c4e] p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  Composição dos gastos
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Distribuição dos {expenses.length} lançamentos cadastrados no mês
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div className="inline-flex rounded-lg bg-slate-100 dark:bg-[#0b1933] p-0.5 border border-slate-200 dark:border-[#1c335c] text-[11px]">
                  <button
                    type="button"
                    onClick={() => { setGrouping('category'); setHoveredCatIdx(null); }}
                    className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
                      grouping === 'category'
                        ? 'bg-white dark:bg-[#132a52] font-semibold text-slate-900 dark:text-white shadow-2xs'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    Categorias
                  </button>
                  <button
                    type="button"
                    onClick={() => { setGrouping('cycle'); setHoveredCatIdx(null); }}
                    className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
                      grouping === 'cycle'
                        ? 'bg-white dark:bg-[#132a52] font-semibold text-slate-900 dark:text-white shadow-2xs'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    Ciclos
                  </button>
                  <button
                    type="button"
                    onClick={() => { setGrouping('status'); setHoveredCatIdx(null); }}
                    className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
                      grouping === 'status'
                        ? 'bg-white dark:bg-[#132a52] font-semibold text-slate-900 dark:text-white shadow-2xs'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    Situação
                  </button>
                </div>

                <button
                  onClick={onNavigateToBills}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-sky-400 hover:underline cursor-pointer ml-1"
                >
                  <span>Ver contas</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {groupedRows.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
                Nenhuma conta cadastrada neste mês ainda. Clique em <strong>+ Nova conta</strong> para começar.
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row items-center gap-6">
                <DonutChart
                  segments={donutSegments}
                  size={184}
                  strokeWidth={24}
                  centerSubtext="Total gasto"
                  centerText={formatCurrency(totals.totalExpenses)}
                  activeIndex={hoveredCatIdx}
                  onHoverSegment={setHoveredCatIdx}
                />

                <div className="flex-1 w-full divide-y divide-slate-100 dark:divide-[#142544]">
                  {groupedRows.map((row, idx) => {
                    const pct = totals.totalExpenses > 0
                      ? Math.round((row.value / totals.totalExpenses) * 100)
                      : 0;

                    return (
                      <div
                        key={row.label}
                        onMouseEnter={() => setHoveredCatIdx(idx)}
                        onMouseLeave={() => setHoveredCatIdx(null)}
                        className={`py-2.5 transition-colors cursor-default ${
                          hoveredCatIdx === idx ? 'bg-slate-50 dark:bg-[#0b1933] -mx-2 px-2 rounded' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3 text-xs">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="w-2.5 h-2.5 rounded-xs shrink-0" style={{ backgroundColor: row.color }} />
                            <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                              {row.label}
                            </span>
                            <span className="text-slate-400 dark:text-slate-500 shrink-0">
                              · {row.count}
                            </span>
                          </div>

                          <div className="flex items-center gap-3 shrink-0 font-num">
                            <span className="text-slate-500 dark:text-slate-400 w-9 text-right">
                              {pct}%
                            </span>
                            <span className="font-semibold text-slate-900 dark:text-white w-24 text-right">
                              {formatCurrency(row.value)}
                            </span>
                          </div>
                        </div>

                        <div className="mt-1.5 w-full h-1 rounded-full bg-slate-100 dark:bg-[#0b1933] overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-200"
                            style={{ width: `${Math.max(2, pct)}%`, backgroundColor: row.color }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="bg-white dark:bg-[#081329] rounded-xl border border-slate-200 dark:border-[#1a2c4e] p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  Fluxo por ciclo e holerite
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Composição das duas entradas mensais e descontos em folha
                </p>
              </div>
              <button
                onClick={onOpenPayroll}
                className="text-xs font-semibold text-emerald-700 dark:text-sky-400 hover:underline cursor-pointer"
              >
                Configurar holerite
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-[#1a2c4e] text-slate-500 dark:text-slate-400">
                    <th className="py-2 font-medium">Ciclo</th>
                    <th className="py-2 font-medium text-right">Entrada</th>
                    <th className="py-2 font-medium text-right">Contas</th>
                    <th className="py-2 font-medium text-right">Sobra livre</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#142544] font-num">
                  <tr>
                    <td className="py-3 font-sans font-medium text-slate-900 dark:text-white">
                      5º dia útil (Salário)
                    </td>
                    <td className="py-3 text-right text-slate-700 dark:text-slate-300">
                      {formatCurrency(totals.netSalary)}
                    </td>
                    <td className="py-3 text-right text-rose-600 dark:text-rose-400">
                      -{formatCurrency(totals.salaryTotal)}
                    </td>
                    <td className={`py-3 text-right font-semibold ${totals.salaryFree >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                      {formatCurrency(totals.salaryFree)}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 font-sans font-medium text-slate-900 dark:text-white">
                      Dia 20 (Adiantamento)
                    </td>
                    <td className="py-3 text-right text-slate-700 dark:text-slate-300">
                      {formatCurrency(totals.advanceAmount)}
                    </td>
                    <td className="py-3 text-right text-rose-600 dark:text-rose-400">
                      -{formatCurrency(totals.advanceTotal)}
                    </td>
                    <td className={`py-3 text-right font-semibold ${totals.advanceFree >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                      {formatCurrency(totals.advanceFree)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 dark:border-[#142544] grid grid-cols-3 gap-4 text-xs">
            <div>
              <span className="text-slate-500 dark:text-slate-400 block">Salário bruto</span>
              <span className="font-semibold font-num text-slate-900 dark:text-white mt-0.5 block">
                {formatCurrency(payroll.grossSalary)}
              </span>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400 block">Descontos (INSS + VA)</span>
              <span className="font-semibold font-num text-rose-600 dark:text-rose-400 mt-0.5 block">
                -{formatCurrency(totalDiscounts)}
              </span>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400 block">Aportes CDB ({selectedYear})</span>
              <span className="font-semibold font-num text-emerald-600 dark:text-emerald-400 mt-0.5 block">
                {formatCurrency(totals.totalInvested)}
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
