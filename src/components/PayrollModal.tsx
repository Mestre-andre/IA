import React, { useState } from 'react';
import { PayrollConfig } from '../types/finance';
import { formatCurrency } from '../utils/formatters';
import { X, ReceiptText } from 'lucide-react';

interface PayrollModalProps {
  payroll: PayrollConfig;
  isOpen: boolean;
  onClose: () => void;
  onSave: (config: PayrollConfig) => void;
}

export const PayrollModal: React.FC<PayrollModalProps> = ({
  payroll,
  isOpen,
  onClose,
  onSave,
}) => {
  const [formData, setFormData] = useState<PayrollConfig>({ ...payroll });

  if (!isOpen) return null;

  const netSalary =
    formData.grossSalary -
    formData.inssDiscount -
    formData.mealAllowanceDiscount -
    formData.otherDiscounts;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#020814]/75 backdrop-blur-xs animate-in fade-in">
      <div className="relative w-full max-w-md rounded-2xl bg-white dark:bg-[#081329] border border-slate-200 dark:border-[#1a2c4e] p-6 text-slate-900 dark:text-slate-100 shadow-xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 dark:hover:text-white p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-[#0b1933] transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/80 flex items-center justify-center text-emerald-600 dark:text-emerald-400 font-bold border border-transparent dark:border-emerald-800/60">
            <ReceiptText className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Salário & Holerite
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Configure seu salário bruto e deduções
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Salário Bruto (R$)
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={formData.grossSalary}
                onChange={(e) => setFormData({ ...formData, grossSalary: parseFloat(e.target.value) || 0 })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0b1933] border border-slate-200 dark:border-[#1c335c] rounded-xl text-xs text-slate-900 dark:text-white font-bold focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Adiantamento Dia 20 (R$)
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={formData.advanceAmount}
                onChange={(e) => setFormData({ ...formData, advanceAmount: parseFloat(e.target.value) || 0 })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0b1933] border border-slate-200 dark:border-[#1c335c] rounded-xl text-xs text-slate-900 dark:text-white font-bold focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200 dark:border-[#1a2c4e]">
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-2">
              Descontos em Folha
            </span>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="text-[11px] text-slate-600 dark:text-slate-400 block mb-1">INSS</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.inssDiscount}
                  onChange={(e) => setFormData({ ...formData, inssDiscount: parseFloat(e.target.value) || 0 })}
                  className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-[#0b1933] border border-slate-200 dark:border-[#1c335c] rounded-lg text-xs text-slate-900 dark:text-white font-semibold"
                />
              </div>

              <div>
                <label className="text-[11px] text-slate-600 dark:text-slate-400 block mb-1">Vale Alim. (VA)</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.mealAllowanceDiscount}
                  onChange={(e) => setFormData({ ...formData, mealAllowanceDiscount: parseFloat(e.target.value) || 0 })}
                  className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-[#0b1933] border border-slate-200 dark:border-[#1c335c] rounded-lg text-xs text-slate-900 dark:text-white font-semibold"
                />
              </div>

              <div>
                <label className="text-[11px] text-slate-600 dark:text-slate-400 block mb-1">Outros</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.otherDiscounts}
                  onChange={(e) => setFormData({ ...formData, otherDiscounts: parseFloat(e.target.value) || 0 })}
                  className="w-full px-2.5 py-1.5 bg-slate-50 dark:bg-[#0b1933] border border-slate-200 dark:border-[#1c335c] rounded-lg text-xs text-slate-900 dark:text-white font-semibold"
                />
              </div>
            </div>
          </div>

          {/* Resumo */}
          <div className="p-3.5 bg-slate-50 dark:bg-[#060f21] border border-slate-200 dark:border-[#1a2c4e] rounded-xl space-y-1.5">
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>Salário Bruto:</span>
              <span className="font-bold text-slate-900 dark:text-white">{formatCurrency(formData.grossSalary)}</span>
            </div>
            <div className="flex justify-between text-rose-600 dark:text-rose-400">
              <span>Total de Descontos:</span>
              <span className="font-bold">-{formatCurrency(formData.inssDiscount + formData.mealAllowanceDiscount + formData.otherDiscounts)}</span>
            </div>
            <div className="flex justify-between text-sm font-black text-slate-900 dark:text-white pt-2 border-t border-slate-200 dark:border-[#1a2c4e]">
              <span>Salário Líquido que Entra na Conta:</span>
              <span className="text-emerald-600 dark:text-emerald-400">{formatCurrency(netSalary)}</span>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200 dark:border-[#1a2c4e]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition cursor-pointer shadow-sm shadow-emerald-600/30"
            >
              Salvar Holerite
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
