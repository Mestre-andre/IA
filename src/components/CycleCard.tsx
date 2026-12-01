import React, { useState } from 'react';
import { ExpenseItem, PaymentCycle } from '../types/finance';
import { formatCurrency } from '../utils/formatters';
import { Plus, Check, Trash2, Edit3, Search, Star } from 'lucide-react';

interface CycleCardProps {
  cycle: PaymentCycle;
  title: string;
  incomeReference: number;
  incomeLabel: string;
  expenses: ExpenseItem[];
  totalBlock: number;
  paidBlock: number;
  pendingBlock: number;
  freeBlock: number;
  onToggleStatus: (id: string) => void;
  onTogglePrincipal: (id: string) => void;
  onEditExpense: (expense: ExpenseItem) => void;
  onDeleteExpense: (id: string) => void;
  onAddExpense: (cycle: PaymentCycle) => void;
}

export const CycleCard: React.FC<CycleCardProps> = ({
  cycle,
  title,
  incomeReference,
  incomeLabel,
  expenses,
  totalBlock,
  paidBlock,
  pendingBlock,
  freeBlock,
  onToggleStatus,
  onTogglePrincipal,
  onEditExpense,
  onDeleteExpense,
  onAddExpense,
}) => {
  const [filterPrincipalOnly, setFilterPrincipalOnly] = useState(false);
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'paid'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredExpenses = expenses.filter((item) => {
    if (filterPrincipalOnly && !item.isPrincipal) return false;
    if (filterStatus !== 'all' && item.status !== filterStatus) return false;
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      const descMatches = item.description.toLowerCase().includes(term);
      const catMatches = item.category.toLowerCase().includes(term);
      if (!descMatches && !catMatches) return false;
    }
    return true;
  });

  return (
    <section className="rounded-xl bg-white dark:bg-[#081329] border border-slate-200 dark:border-[#1a2c4e] overflow-hidden flex flex-col h-full">
      {/* Cabeçalho */}
      <div className="px-5 py-4 border-b border-slate-200 dark:border-[#1a2c4e] flex items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            {title}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-num">
            {incomeLabel}: <strong className="text-slate-900 dark:text-slate-200">{formatCurrency(incomeReference)}</strong>
          </p>
        </div>

        <button
          onClick={() => onAddExpense(cycle)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Adicionar</span>
        </button>
      </div>

      {/* Faixa de Resumo Financeiro (Sem caixas aninhadas) */}
      <div className="grid grid-cols-4 border-b border-slate-200 dark:border-[#1a2c4e] divide-x divide-slate-200 dark:divide-[#142544] bg-slate-50/70 dark:bg-[#060f21] text-left">
        <div className="px-3 py-2.5">
          <span className="text-[11px] text-slate-500 dark:text-slate-400 block">Total</span>
          <span className="text-xs sm:text-sm font-semibold font-num text-slate-900 dark:text-white">
            {formatCurrency(totalBlock)}
          </span>
        </div>
        <div className="px-3 py-2.5">
          <span className="text-[11px] text-slate-500 dark:text-slate-400 block">Pago</span>
          <span className="text-xs sm:text-sm font-semibold font-num text-emerald-600 dark:text-emerald-400">
            {formatCurrency(paidBlock)}
          </span>
        </div>
        <div className="px-3 py-2.5">
          <span className="text-[11px] text-slate-500 dark:text-slate-400 block">Pendente</span>
          <span className="text-xs sm:text-sm font-semibold font-num text-rose-600 dark:text-rose-400">
            {formatCurrency(pendingBlock)}
          </span>
        </div>
        <div className="px-3 py-2.5">
          <span className="text-[11px] text-slate-500 dark:text-slate-400 block">Sobra</span>
          <span className={`text-xs sm:text-sm font-bold font-num ${freeBlock >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
            {formatCurrency(freeBlock)}
          </span>
        </div>
      </div>

      {/* Barra de Busca e Filtros */}
      <div className="px-4 py-2.5 border-b border-slate-100 dark:border-[#142544] flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="relative flex-1 min-w-[140px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Filtrar contas..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 bg-slate-50 dark:bg-[#0b1933] border border-slate-200 dark:border-[#1c335c] rounded-lg text-xs text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:border-sky-500"
          />
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => setFilterPrincipalOnly(!filterPrincipalOnly)}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium inline-flex items-center gap-1 transition-colors cursor-pointer border whitespace-nowrap ${
              filterPrincipalOnly
                ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-300'
                : 'bg-white dark:bg-[#0b1933] border-slate-200 dark:border-[#1c335c] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Star className={`w-3 h-3 ${filterPrincipalOnly ? 'fill-amber-500 text-amber-500' : ''}`} />
            <span>Principais</span>
          </button>

          <div className="inline-flex rounded-lg bg-slate-100 dark:bg-[#0b1933] p-0.5 border border-slate-200 dark:border-[#1c335c] text-xs">
            <button
              onClick={() => setFilterStatus('all')}
              className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
                filterStatus === 'all'
                  ? 'bg-white dark:bg-[#132a52] font-semibold text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Todas
            </button>
            <button
              onClick={() => setFilterStatus('pending')}
              className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
                filterStatus === 'pending'
                  ? 'bg-white dark:bg-[#132a52] font-semibold text-rose-600 dark:text-rose-400 shadow-2xs'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Pendentes
            </button>
            <button
              onClick={() => setFilterStatus('paid')}
              className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
                filterStatus === 'paid'
                  ? 'bg-white dark:bg-[#132a52] font-semibold text-emerald-600 dark:text-emerald-400 shadow-2xs'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Pagas
            </button>
          </div>
        </div>
      </div>

      {/* Lista de Contas */}
      <div className="flex-1 divide-y divide-slate-100 dark:divide-[#142544] overflow-y-auto max-h-[520px]">
        {filteredExpenses.length === 0 ? (
          <div className="py-12 px-4 text-center text-slate-400 text-xs">
            Nenhuma conta encontrada para este filtro.
          </div>
        ) : (
          filteredExpenses.map((item) => {
            const isPaid = item.status === 'paid';
            return (
              <div
                key={item.id}
                className="px-4 py-3 hover:bg-slate-50 dark:hover:bg-[#0b1933]/70 transition-colors flex items-center justify-between gap-3 group"
              >
                {/* Esquerda: Nome e Metadados em texto limpo */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className={`text-sm font-semibold truncate ${isPaid ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-900 dark:text-white'}`}>
                      {item.description}
                    </span>

                    <button
                      onClick={() => onTogglePrincipal(item.id)}
                      className={`p-1 md:p-0.5 rounded transition-opacity cursor-pointer shrink-0 ${
                        item.isPrincipal
                          ? 'text-amber-500 opacity-100'
                          : 'text-slate-300 dark:text-slate-600 hover:text-amber-500 opacity-100 md:opacity-0 md:group-hover:opacity-100'
                      }`}
                      title={item.isPrincipal ? 'Conta principal (essencial)' : 'Marcar como conta principal'}
                    >
                      <Star className={`w-3.5 h-3.5 ${item.isPrincipal ? 'fill-amber-500' : ''}`} />
                    </button>
                  </div>

                  {/* Metadados sem pílulas, usando separador · */}
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate flex items-center gap-1.5">
                    <span className="font-num">{item.date || '--/--'}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{item.category}</span>
                    {item.installmentTotal && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-num text-slate-600 dark:text-slate-300 font-medium">
                          Parcela {item.installmentCurrent || 1}/{item.installmentTotal}
                        </span>
                      </>
                    )}
                    {item.paidAmount !== undefined && item.paidAmount < item.amount && isPaid && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-num text-amber-600 dark:text-amber-400">
                          Parcial {formatCurrency(item.paidAmount)}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Direita: Valor + Ação Pagar/Pago + Editar/Excluir */}
                <div className="flex items-center gap-2.5 shrink-0">
                  <span className={`text-sm font-semibold font-num ${isPaid ? 'text-slate-400 dark:text-slate-500' : 'text-slate-900 dark:text-white'}`}>
                    {formatCurrency(item.amount)}
                  </span>

                  <button
                    onClick={() => onToggleStatus(item.id)}
                    className={`h-8 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1 whitespace-nowrap ${
                      isPaid
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100'
                        : 'bg-rose-600 hover:bg-rose-700 text-white'
                    }`}
                    title={isPaid ? 'Marcar como pendente' : 'Marcar como pago'}
                  >
                    {isPaid && <Check className="w-3.5 h-3.5" />}
                    <span>{isPaid ? 'Pago' : 'Pendente'}</span>
                  </button>

                  <div className="flex items-center opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => onEditExpense(item)}
                      className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#102347] transition-colors cursor-pointer"
                      title="Editar"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDeleteExpense(item.id)}
                      className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-[#102347] transition-colors cursor-pointer"
                      title="Excluir"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Rodapé */}
      <div className="px-4 py-2.5 bg-slate-50 dark:bg-[#060f21] border-t border-slate-200 dark:border-[#1a2c4e] flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span>{filteredExpenses.length} {filteredExpenses.length === 1 ? 'lançamento' : 'lançamentos'}</span>
        <button
          onClick={() => onAddExpense(cycle)}
          className="font-semibold text-emerald-700 dark:text-sky-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Novo lançamento</span>
        </button>
      </div>
    </section>
  );
};
