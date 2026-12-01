import React from 'react';
import { Plus, LogOut } from 'lucide-react';
import { ActiveScreen } from './BottomNavBar';

interface AppHeaderProps {
  activeScreen: ActiveScreen;
  userEmail?: string | null;
  onChangeScreen: (screen: ActiveScreen) => void;
  onOpenNewTransaction: () => void;
  onSignOut: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  activeScreen,
  userEmail,
  onChangeScreen,
  onOpenNewTransaction,
  onSignOut,
}) => {
  const navItems: { id: ActiveScreen; label: string }[] = [
    { id: 'summary_charts', label: 'Resumo' },
    { id: 'bills', label: 'Lançamentos' },
    { id: 'investments', label: 'Caixinha CDB' },
  ];

  return (
    <header className="sticky top-0 z-30 bg-white dark:bg-[#081329] border-b border-slate-200 dark:border-[#1a2c4e]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-6">
        <button
          onClick={() => onChangeScreen('summary_charts')}
          className="text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
        >
          FluxoFin
        </button>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
          {navItems.map((item) => {
            const isActive = activeScreen === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onChangeScreen(item.id)}
                className={`py-4 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'border-emerald-600 dark:border-sky-400 text-slate-900 dark:text-white font-semibold'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          {userEmail && (
            <span className="hidden lg:inline text-xs text-slate-500 dark:text-slate-400 max-w-[180px] truncate mr-1">
              {userEmail}
            </span>
          )}

          <button
            onClick={onOpenNewTransaction}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Nova conta</span>
          </button>

          <button
            onClick={onSignOut}
            className="p-2 rounded-lg border border-slate-200 dark:border-[#1a2c4e] dark:bg-[#0b1933] text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-[#102347] transition-colors cursor-pointer"
            title="Sair da conta"
            aria-label="Sair da conta"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
