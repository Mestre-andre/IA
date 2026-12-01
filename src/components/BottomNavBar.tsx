import React from 'react';
import { BarChart3, CheckSquare, Plus, PiggyBank, ReceiptText } from 'lucide-react';

export type ActiveScreen = 'summary_charts' | 'bills' | 'investments';

interface BottomNavBarProps {
  activeScreen: ActiveScreen;
  onChangeScreen: (screen: ActiveScreen) => void;
  onOpenPayroll: () => void;
  onOpenAddExpense: () => void;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({
  activeScreen,
  onChangeScreen,
  onOpenPayroll,
  onOpenAddExpense,
}) => {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-[#081329] border-t border-slate-200 dark:border-[#1a2c4e] px-2 py-1.5 flex items-center justify-around text-[11px]">
      <button
        onClick={() => onChangeScreen('summary_charts')}
        className={`flex flex-col items-center gap-0.5 py-1 px-2 cursor-pointer transition-colors ${
          activeScreen === 'summary_charts'
            ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
            : 'text-slate-500 dark:text-slate-400'
        }`}
      >
        <BarChart3 className="w-5 h-5" />
        <span>Resumo</span>
      </button>

      <button
        onClick={() => onChangeScreen('bills')}
        className={`flex flex-col items-center gap-0.5 py-1 px-2 cursor-pointer transition-colors ${
          activeScreen === 'bills'
            ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
            : 'text-slate-500 dark:text-slate-400'
        }`}
      >
        <CheckSquare className="w-5 h-5" />
        <span>Lançamentos</span>
      </button>

      <button
        onClick={onOpenAddExpense}
        className="flex flex-col items-center gap-0.5 py-1 px-2 cursor-pointer text-emerald-600 dark:text-emerald-400 font-semibold"
        title="Nova conta"
      >
        <Plus className="w-5 h-5" />
        <span>Nova</span>
      </button>

      <button
        onClick={() => onChangeScreen('investments')}
        className={`flex flex-col items-center gap-0.5 py-1 px-2 cursor-pointer transition-colors ${
          activeScreen === 'investments'
            ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
            : 'text-slate-500 dark:text-slate-400'
        }`}
      >
        <PiggyBank className="w-5 h-5" />
        <span>CDB</span>
      </button>

      <button
        onClick={onOpenPayroll}
        className="flex flex-col items-center gap-0.5 py-1 px-2 cursor-pointer text-slate-500 dark:text-slate-400"
      >
        <ReceiptText className="w-5 h-5" />
        <span>Holerite</span>
      </button>
    </nav>
  );
};
