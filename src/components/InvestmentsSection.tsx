import React, { useState } from 'react';
import { InvestmentMonth } from '../types/finance';
import { formatCurrency } from '../utils/formatters';
import { Plus, Trash2, CalendarPlus } from 'lucide-react';

interface InvestmentsSectionProps {
  investments: InvestmentMonth[];
  currentYear: number;
  onInitYear: (year: number) => void;
  onAddInvestment: (item: Omit<InvestmentMonth, 'id' | 'accumulatedBalance'>) => void;
  onUpdateInvestment: (id: string, updated: Partial<InvestmentMonth>) => void;
  onDeleteInvestment: (id: string) => void;
}

export const InvestmentsSection: React.FC<InvestmentsSectionProps> = ({
  investments,
  currentYear,
  onInitYear,
  onAddInvestment,
  onUpdateInvestment,
  onDeleteInvestment,
}) => {
  const [activeTab, setActiveTab] = useState<'table' | 'simulator'>('table');
  const [simMonthly, setSimMonthly] = useState<number>(200);
  const [simMonths, setSimMonths] = useState<number>(12);
  const [cdiRate, setCdiRate] = useState<number>(13.15);

  const [newMonthNum, setNewMonthNum] = useState<number>(new Date().getMonth() + 1);
  const [newTarget, setNewTarget] = useState<string>('');
  const [newReal, setNewReal] = useState<string>('');
  const [showAddRow, setShowAddRow] = useState<boolean>(false);

  const totalAportado = investments.reduce((sum, item) => sum + (item.realContribution || 0), 0);
  const totalMeta = investments.reduce((sum, item) => sum + (item.targetContribution || 0), 0);

  const monthlyRate = Math.pow(1 + cdiRate / 100, 1 / 12) - 1;
  let simulatedBalance = 0;
  let simulatedInvested = 0;
  for (let i = 0; i < simMonths; i++) {
    simulatedInvested += simMonthly;
    simulatedBalance = (simulatedBalance + simMonthly) * (1 + monthlyRate);
  }
  const simulatedYield = Math.max(0, simulatedBalance - simulatedInvested);

  const handleCreateMonth = (e: React.FormEvent) => {
    e.preventDefault();
    const targetVal = parseFloat(newTarget) || 0;
    const realVal = parseFloat(newReal) || 0;
    const label = `${String(newMonthNum).padStart(2, '0')}/${currentYear}`;
    onAddInvestment({
      yearRef: currentYear,
      monthNumber: newMonthNum,
      monthLabel: label,
      targetContribution: targetVal,
      realContribution: realVal,
      estimatedReturnRate: 1.05,
      status: realVal > 0 ? 'completed' : 'pending',
    });
    setNewTarget('');
    setNewReal('');
    setShowAddRow(false);
  };

  return (
    <section className="rounded-xl bg-white dark:bg-[#081329] border border-slate-200 dark:border-[#1a2c4e] p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-200 dark:border-[#1a2c4e]">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Caixinha CDB e reservas
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Controle de aportes salvos na sua conta · Rendimento base 100% do CDI
          </p>
        </div>

        <div className="flex items-center gap-6 text-right font-num">
          <div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 block font-sans">
              Total aportado
            </span>
            <span className="text-base font-bold text-emerald-600 dark:text-emerald-400">
              {formatCurrency(totalAportado)}
            </span>
          </div>
          <div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 block font-sans">
              Meta planejada
            </span>
            <span className="text-base font-bold text-slate-900 dark:text-white">
              {formatCurrency(totalMeta)}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-[#1a2c4e] mt-2 mb-5">
        <div className="flex gap-6 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('table')}
            className={`py-2.5 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'table'
                ? 'border-emerald-600 dark:border-sky-400 text-slate-900 dark:text-white'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Aportes mês a mês
          </button>
          <button
            onClick={() => setActiveTab('simulator')}
            className={`py-2.5 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'simulator'
                ? 'border-emerald-600 dark:border-sky-400 text-slate-900 dark:text-white'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Simulador de rendimento
          </button>
        </div>

        {activeTab === 'table' && (
          <div className="flex items-center gap-2 pb-1.5">
            <button
              onClick={() => setShowAddRow((v) => !v)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-[#1c335c] bg-white dark:bg-[#0b1933] hover:bg-slate-50 dark:hover:bg-[#102347] text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Adicionar mês</span>
            </button>
            <button
              onClick={() => onInitYear(currentYear)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <CalendarPlus className="w-3.5 h-3.5" />
              <span>Gerar 12 meses de {currentYear}</span>
            </button>
          </div>
        )}
      </div>

      {activeTab === 'table' ? (
        <div className="space-y-4">
          {showAddRow && (
            <form
              onSubmit={handleCreateMonth}
              className="p-3.5 rounded-lg bg-slate-50 dark:bg-[#060f21] border border-slate-200 dark:border-[#1a2c4e] flex flex-wrap items-end gap-3 text-xs"
            >
              <div>
                <label className="block text-slate-500 dark:text-slate-400 mb-1">Mês ({currentYear})</label>
                <select
                  value={newMonthNum}
                  onChange={(e) => setNewMonthNum(Number(e.target.value))}
                  className="px-2.5 py-1.5 rounded-md bg-white dark:bg-[#0b1933] border border-slate-200 dark:border-[#1c335c] text-slate-900 dark:text-white font-num"
                >
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                    <option key={m} value={m}>
                      {String(m).padStart(2, '0')}/{currentYear}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-slate-500 dark:text-slate-400 mb-1">Meta (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  value={newTarget}
                  onChange={(e) => setNewTarget(e.target.value)}
                  placeholder="0,00"
                  className="w-28 px-2.5 py-1.5 rounded-md bg-white dark:bg-[#0b1933] border border-slate-200 dark:border-[#1c335c] text-slate-900 dark:text-white font-num"
                />
              </div>
              <div>
                <label className="block text-slate-500 dark:text-slate-400 mb-1">Aportado (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  value={newReal}
                  onChange={(e) => setNewReal(e.target.value)}
                  placeholder="0,00"
                  className="w-28 px-2.5 py-1.5 rounded-md bg-white dark:bg-[#0b1933] border border-slate-200 dark:border-[#1c335c] text-slate-900 dark:text-white font-num"
                />
              </div>
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer"
              >
                Salvar mês
              </button>
            </form>
          )}

          {investments.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
              Nenhum mês cadastrado na Caixinha CDB ainda. Clique em <strong>Adicionar mês</strong> ou <strong>Gerar 12 meses de {currentYear}</strong> para começar.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-[#1a2c4e] text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 px-3 font-medium">Mês</th>
                    <th className="py-2.5 px-3 font-medium">Meta (R$)</th>
                    <th className="py-2.5 px-3 font-medium">Aportado (R$)</th>
                    <th className="py-2.5 px-3 font-medium">Taxa mensal</th>
                    <th className="py-2.5 px-3 font-medium">Situação</th>
                    <th className="py-2.5 px-3 font-medium text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#142544]">
                  {investments.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-[#0b1933]/60 transition-colors">
                      <td className="py-2.5 px-3 font-medium text-slate-900 dark:text-white font-num">
                        {item.monthLabel}
                      </td>
                      <td className="py-2.5 px-3">
                        <input
                          type="number"
                          value={item.targetContribution}
                          onChange={(e) => onUpdateInvestment(item.id, { targetContribution: parseFloat(e.target.value) || 0 })}
                          className="w-24 px-2.5 py-1 rounded-md bg-slate-50 dark:bg-[#0b1933] border border-slate-200 dark:border-[#1c335c] text-slate-900 dark:text-white text-xs font-num focus:outline-none focus:border-emerald-600"
                        />
                      </td>
                      <td className="py-2.5 px-3">
                        <input
                          type="number"
                          value={item.realContribution}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value) || 0;
                            onUpdateInvestment(item.id, {
                              realContribution: val,
                              status: val > 0 ? 'completed' : 'pending',
                            });
                          }}
                          className={`w-24 px-2.5 py-1 rounded-md text-xs font-num font-semibold focus:outline-none border ${
                            item.realContribution > 0
                              ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                              : 'border-slate-200 dark:border-[#1c335c] bg-slate-50 dark:bg-[#0b1933] text-slate-900 dark:text-white'
                          }`}
                        />
                      </td>
                      <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400 font-num">
                        {item.estimatedReturnRate}% a.m.
                      </td>
                      <td className="py-2.5 px-3">
                        <span className={`font-medium ${item.status === 'completed' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'}`}>
                          {item.status === 'completed' ? 'Aportado' : 'Planejado'}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <div className="inline-flex items-center gap-3">
                          <button
                            onClick={() => {
                              const newStatus = item.status === 'completed' ? 'pending' : 'completed';
                              const newReal = newStatus === 'completed' && item.realContribution === 0 ? (item.targetContribution || 100) : item.realContribution;
                              onUpdateInvestment(item.id, { status: newStatus, realContribution: newReal });
                            }}
                            className="text-xs text-emerald-700 dark:text-emerald-400 hover:underline font-semibold cursor-pointer"
                          >
                            {item.status === 'completed' ? 'Desfazer' : 'Confirmar'}
                          </button>
                          <button
                            onClick={() => onDeleteInvestment(item.id)}
                            className="p-1 rounded text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                            title="Excluir mês"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-600 dark:text-slate-400">Aporte mensal</span>
                <strong className="text-slate-900 dark:text-white font-num">{formatCurrency(simMonthly)}</strong>
              </div>
              <input
                type="range"
                min="50"
                max="2000"
                step="50"
                value={simMonthly}
                onChange={(e) => setSimMonthly(Number(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-600 dark:text-slate-400">Prazo</span>
                <strong className="text-slate-900 dark:text-white font-num">{simMonths} meses</strong>
              </div>
              <input
                type="range"
                min="3"
                max="60"
                step="1"
                value={simMonths}
                onChange={(e) => setSimMonths(Number(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer"
              />
            </div>

            <div>
              <label className="text-xs text-slate-600 dark:text-slate-400 block mb-1">
                Taxa CDI anual (%)
              </label>
              <input
                type="number"
                step="0.1"
                value={cdiRate}
                onChange={(e) => setCdiRate(parseFloat(e.target.value) || 10)}
                className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-[#0b1933] border border-slate-200 dark:border-[#1c335c] text-xs text-slate-900 dark:text-white font-num font-semibold"
              />
            </div>
          </div>

          <div className="p-5 rounded-xl bg-slate-50 dark:bg-[#060f21] border border-slate-200 dark:border-[#1a2c4e] flex flex-col justify-between">
            <div>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">
                Saldo bruto estimado em {simMonths} meses
              </span>
              <div className="text-2xl font-bold font-num text-emerald-600 dark:text-emerald-400 mt-1">
                {formatCurrency(simulatedBalance)}
              </div>
            </div>

            <div className="space-y-2 pt-4 mt-4 border-t border-slate-200 dark:border-[#1a2c4e] text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Total depositado:</span>
                <span className="font-semibold font-num text-slate-800 dark:text-slate-200">{formatCurrency(simulatedInvested)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Rendimento estimado:</span>
                <span className="font-semibold font-num text-emerald-600 dark:text-emerald-400">+{formatCurrency(simulatedYield)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
