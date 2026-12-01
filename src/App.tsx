import React, { useState, useEffect } from 'react';
import { useAuth } from './contexts/AuthContext';
import { useFinanceStore } from './hooks/useFinanceStore';
import { AppHeader } from './components/AppHeader';
import { ExpensesSummaryDashboard } from './components/ExpensesSummaryDashboard';
import { CycleCard } from './components/CycleCard';
import { InvestmentsSection } from './components/InvestmentsSection';
import { TransactionModal } from './components/TransactionModal';
import { PayrollModal } from './components/PayrollModal';
import { SpreadsheetImportModal } from './components/SpreadsheetImportModal';
import { BottomNavBar, ActiveScreen } from './components/BottomNavBar';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallModal } from './components/PWAInstallModal';
import { ExpenseItem, PaymentCycle } from './types/finance';
import { ChevronLeft, ChevronRight, ReceiptText, FileSpreadsheet, Sun, Moon, X } from 'lucide-react';

const MONTH_NAMES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

export default function App() {
  const { user, isAuthReady, isSigningIn, authError, signInWithGoogle, signOutUser } = useAuth();
  const [activeScreen, setActiveScreen] = useState<ActiveScreen>('summary_charts');
  const [monthIndex, setMonthIndex] = useState(() => new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(() => new Date().getFullYear());

  const {
    payroll,
    expenses,
    investments,
    monthlyBreakdown,
    salaryExpenses,
    advanceExpenses,
    loadingData,
    actionError,
    dismissError,
    totals,
    actions,
  } = useFinanceStore(user?.uid ?? null, isAuthReady, monthIndex + 1, currentYear);

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('fluxofin_theme_v2');
      return saved === 'dark' || saved === 'light' ? saved : 'dark';
    } catch {
      return 'dark';
    }
  });

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('fluxofin_theme_v2', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<ExpenseItem | null>(null);
  const [txDefaultCycle, setTxDefaultCycle] = useState<PaymentCycle>('salary');
  const [isPayrollModalOpen, setIsPayrollModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  const handleChangeMonth = (direction: 'prev' | 'next') => {
    if (direction === 'prev') {
      if (monthIndex === 0) {
        setMonthIndex(11);
        setCurrentYear((y) => y - 1);
      } else {
        setMonthIndex((m) => m - 1);
      }
    } else {
      if (monthIndex === 11) {
        setMonthIndex(0);
        setCurrentYear((y) => y + 1);
      } else {
        setMonthIndex((m) => m + 1);
      }
    }
  };

  const handleOpenAddExpense = (cycle: PaymentCycle = 'salary') => {
    setEditingExpense(null);
    setTxDefaultCycle(cycle);
    setIsTxModalOpen(true);
  };

  const handleEditExpense = (expense: ExpenseItem) => {
    setEditingExpense(expense);
    setTxDefaultCycle(expense.cycle);
    setIsTxModalOpen(true);
  };

  const handleSaveExpense = (itemData: Omit<ExpenseItem, 'id'>, id?: string) => {
    if (id) {
      actions.updateExpense(id, itemData);
    } else {
      actions.addExpense(itemData);
    }
  };

  const currentMonthLabel = `${MONTH_NAMES[monthIndex]} ${currentYear}`;

  if (!isAuthReady) {
    return (
      <div className="min-h-screen bg-[#f7f8fa] dark:bg-[#050d1d] flex items-center justify-center p-4">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Carregando FluxoFin...
        </span>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#f7f8fa] dark:bg-[#050d1d] text-slate-900 dark:text-slate-100 flex flex-col justify-between p-4 transition-colors">
        <div className="flex justify-end">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg bg-white dark:bg-[#081329] border border-slate-200 dark:border-[#1a2c4e] text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#0b1933] cursor-pointer"
            aria-label="Alternar tema"
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-amber-400" />}
          </button>
        </div>

        <div className="max-w-sm w-full mx-auto bg-white dark:bg-[#081329] border border-slate-200 dark:border-[#1a2c4e] rounded-xl p-6 sm:p-7">
          <div className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            FluxoFin
          </div>
          <h1 className="text-base font-semibold text-slate-900 dark:text-white mt-4">
            Acesse sua gestão financeira
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
            Entre com sua conta Google para salvar seu holerite, contas mensais e Caixinha CDB na nuvem com segurança.
          </p>

          {authError && (
            <div className="mt-4 p-3 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
              {authError}
            </div>
          )}

          <button
            onClick={signInWithGoogle}
            disabled={isSigningIn}
            className="mt-5 w-full py-2.5 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
          >
            {isSigningIn ? 'Conectando...' : 'Entrar com Google'}
          </button>
        </div>

        <div className="text-center text-[11px] text-slate-400 dark:text-slate-500">
          Seus registros ficam vinculados apenas à sua conta.
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f8fa] dark:bg-[#050d1d] text-slate-900 dark:text-slate-100 flex flex-col pb-20 md:pb-12 transition-colors">
      <AppHeader
        activeScreen={activeScreen}
        userEmail={user.email}
        onChangeScreen={setActiveScreen}
        onOpenNewTransaction={() => handleOpenAddExpense('salary')}
        onSignOut={signOutUser}
      />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 pt-6 w-full">
        {actionError && (
          <div className="mb-5 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 flex items-center justify-between gap-3 text-xs text-rose-800 dark:text-rose-200">
            <span>{actionError}</span>
            <button
              onClick={dismissError}
              className="p-1 rounded hover:bg-rose-100 dark:hover:bg-rose-900 cursor-pointer"
              aria-label="Fechar aviso"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-3">
            <div className="inline-flex items-center bg-white dark:bg-[#081329] border border-slate-200 dark:border-[#1a2c4e] rounded-lg px-1 py-1">
              <button
                onClick={() => handleChangeMonth('prev')}
                className="p-1 rounded text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#0b1933] transition-colors cursor-pointer"
                title="Mês anterior"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-3 text-xs font-semibold text-slate-900 dark:text-white min-w-[110px] text-center select-none">
                {currentMonthLabel}
              </span>
              <button
                onClick={() => handleChangeMonth('next')}
                className="p-1 rounded text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#0b1933] transition-colors cursor-pointer"
                title="Próximo mês"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsPayrollModalOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-[#081329] hover:bg-slate-50 dark:hover:bg-[#0b1933] border border-slate-200 dark:border-[#1a2c4e] text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
            >
              <ReceiptText className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
              <span>Holerite</span>
            </button>

            <button
              onClick={() => setIsImportModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-[#081329] hover:bg-slate-50 dark:hover:bg-[#0b1933] border border-slate-200 dark:border-[#1a2c4e] text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
              <span>Importar / Exportar</span>
            </button>

            <PWAInstallModal />

            <button
              onClick={toggleTheme}
              className="p-1.5 rounded-lg bg-white dark:bg-[#081329] hover:bg-slate-50 dark:hover:bg-[#0b1933] border border-slate-200 dark:border-[#1a2c4e] text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
              title={theme === 'light' ? 'Modo escuro' : 'Modo claro'}
              aria-label="Alternar tema"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-amber-400" />}
            </button>
          </div>
        </div>

        {loadingData ? (
          <div className="py-16 text-center text-xs text-slate-500 dark:text-slate-400">
            Sincronizando dados...
          </div>
        ) : (
          <>
            {activeScreen === 'summary_charts' && (
              <ExpensesSummaryDashboard
                expenses={expenses}
                payroll={payroll}
                monthlyBreakdown={monthlyBreakdown}
                investments={investments}
                selectedMonthIndex={monthIndex}
                selectedYear={currentYear}
                totals={totals}
                onSelectMonth={setMonthIndex}
                onOpenPayroll={() => setIsPayrollModalOpen(true)}
                onOpenNewTransaction={() => handleOpenAddExpense('salary')}
                onNavigateToBills={() => setActiveScreen('bills')}
              />
            )}

            {activeScreen === 'bills' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                <CycleCard
                  cycle="salary"
                  title="5º Dia Útil · Salário"
                  incomeLabel="Salário líquido"
                  incomeReference={totals.netSalary}
                  expenses={salaryExpenses}
                  totalBlock={totals.salaryTotal}
                  paidBlock={totals.salaryPaid}
                  pendingBlock={totals.salaryPending}
                  freeBlock={totals.salaryFree}
                  onToggleStatus={actions.toggleExpenseStatus}
                  onTogglePrincipal={actions.togglePrincipal}
                  onEditExpense={handleEditExpense}
                  onDeleteExpense={actions.deleteExpense}
                  onAddExpense={handleOpenAddExpense}
                />

                <CycleCard
                  cycle="advance"
                  title="Dia 20 · Adiantamento"
                  incomeLabel="Adiantamento"
                  incomeReference={totals.advanceAmount}
                  expenses={advanceExpenses}
                  totalBlock={totals.advanceTotal}
                  paidBlock={totals.advancePaid}
                  pendingBlock={totals.advancePending}
                  freeBlock={totals.advanceFree}
                  onToggleStatus={actions.toggleExpenseStatus}
                  onTogglePrincipal={actions.togglePrincipal}
                  onEditExpense={handleEditExpense}
                  onDeleteExpense={actions.deleteExpense}
                  onAddExpense={handleOpenAddExpense}
                />
              </div>
            )}

            {activeScreen === 'investments' && (
              <InvestmentsSection
                investments={investments}
                currentYear={currentYear}
                onInitYear={actions.initInvestmentsYear}
                onAddInvestment={actions.addInvestment}
                onUpdateInvestment={actions.updateInvestment}
                onDeleteInvestment={actions.deleteInvestment}
              />
            )}
          </>
        )}
      </main>

      <BottomNavBar
        activeScreen={activeScreen}
        onChangeScreen={setActiveScreen}
        onOpenPayroll={() => setIsPayrollModalOpen(true)}
        onOpenAddExpense={() => handleOpenAddExpense('salary')}
      />

      <TransactionModal
        isOpen={isTxModalOpen}
        editingExpense={editingExpense}
        defaultCycle={txDefaultCycle}
        onClose={() => setIsTxModalOpen(false)}
        onSave={handleSaveExpense}
      />

      <PayrollModal
        payroll={payroll}
        isOpen={isPayrollModalOpen}
        onClose={() => setIsPayrollModalOpen(false)}
        onSave={actions.updatePayroll}
      />

      <SpreadsheetImportModal
        isOpen={isImportModalOpen}
        expenses={expenses}
        monthLabel={currentMonthLabel}
        onClose={() => setIsImportModalOpen(false)}
        onImport={actions.importExpensesBatch}
        onClearMonth={actions.clearMonthExpenses}
      />

      <OfflineIndicator />
    </div>
  );
}
