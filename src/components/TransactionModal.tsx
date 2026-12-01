import React, { useState, useEffect } from 'react';
import { ExpenseItem, PaymentCycle } from '../types/finance';
import { defaultCategories } from '../data/defaultData';
import { X, Check } from 'lucide-react';

interface TransactionModalProps {
  isOpen: boolean;
  editingExpense: ExpenseItem | null;
  defaultCycle?: PaymentCycle;
  onClose: () => void;
  onSave: (expense: Omit<ExpenseItem, 'id'>, id?: string) => void;
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
  isOpen,
  editingExpense,
  defaultCycle = 'salary',
  onClose,
  onSave,
}) => {
  const [cycle, setCycle] = useState<PaymentCycle>(defaultCycle);
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('12/03');
  const [category, setCategory] = useState('Financeiro / Cartão');
  const [amount, setAmount] = useState<number | ''>('');
  const [status, setStatus] = useState<'pending' | 'paid'>('pending');
  const [isPrincipal, setIsPrincipal] = useState(false);
  const [isInstallment, setIsInstallment] = useState(false);
  const [installmentCurrent, setInstallmentCurrent] = useState<number>(1);
  const [installmentTotal, setInstallmentTotal] = useState<number>(10);

  useEffect(() => {
    if (editingExpense) {
      setCycle(editingExpense.cycle);
      setDescription(editingExpense.description);
      setDate(editingExpense.date);
      setCategory(editingExpense.category);
      setAmount(editingExpense.amount);
      setStatus(editingExpense.status);
      setIsPrincipal(editingExpense.isPrincipal);
      if (editingExpense.installmentTotal) {
        setIsInstallment(true);
        setInstallmentCurrent(editingExpense.installmentCurrent || 1);
        setInstallmentTotal(editingExpense.installmentTotal);
      } else {
        setIsInstallment(false);
      }
    } else {
      setCycle(defaultCycle);
      setDescription('');
      setDate(defaultCycle === 'salary' ? '12/03' : '20/03');
      setCategory(defaultCategories[0]);
      setAmount('');
      setStatus('pending');
      setIsPrincipal(true);
      setIsInstallment(false);
    }
  }, [editingExpense, defaultCycle, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !amount) return;

    onSave(
      {
        cycle,
        description,
        date,
        category,
        amount: Number(amount),
        paidAmount: status === 'paid' ? Number(amount) : 0,
        status,
        isPrincipal,
        installmentCurrent: isInstallment ? installmentCurrent : undefined,
        installmentTotal: isInstallment ? installmentTotal : undefined,
      },
      editingExpense?.id
    );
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

        <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">
          {editingExpense ? 'Editar Conta' : 'Nova Conta'}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
          Preencha os dados do lançamento
        </p>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Ciclo */}
          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
              Ciclo de Pagamento
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setCycle('salary')}
                className={`py-2 px-3 rounded-xl font-bold transition cursor-pointer border ${
                  cycle === 'salary'
                    ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                    : 'bg-slate-50 dark:bg-[#0b1933] border-slate-200 dark:border-[#1c335c] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                5º Dia Útil (Salário)
              </button>
              <button
                type="button"
                onClick={() => setCycle('advance')}
                className={`py-2 px-3 rounded-xl font-bold transition cursor-pointer border ${
                  cycle === 'advance'
                    ? 'bg-cyan-600 border-cyan-600 text-white shadow-xs'
                    : 'bg-slate-50 dark:bg-[#0b1933] border-slate-200 dark:border-[#1c335c] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Dia 20 (Adiantamento)
              </button>
            </div>
          </div>

          {/* Descrição e Valor */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="col-span-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Nome da Conta / Item
              </label>
              <input
                type="text"
                required
                placeholder="Ex: Nubank, Aluguel"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0b1933] border border-slate-200 dark:border-[#1c335c] rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 font-medium"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Valor (R$)
              </label>
              <input
                type="number"
                step="0.01"
                required
                placeholder="0,00"
                value={amount}
                onChange={(e) => setAmount(e.target.value === '' ? '' : parseFloat(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0b1933] border border-slate-200 dark:border-[#1c335c] rounded-xl text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Vencimento e Categoria */}
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Data Prevista
              </label>
              <input
                type="text"
                placeholder="Ex: 12/03"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0b1933] border border-slate-200 dark:border-[#1c335c] rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Categoria
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0b1933] border border-slate-200 dark:border-[#1c335c] rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 cursor-pointer"
              >
                {defaultCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Status e Prioridade */}
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Status
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStatus('pending')}
                  className={`flex-1 py-1.5 rounded-lg font-bold text-xs transition cursor-pointer ${
                    status === 'pending'
                      ? 'bg-red-600 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-[#0b1933] text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-[#1c335c]'
                  }`}
                >
                  PENDENTE
                </button>
                <button
                  type="button"
                  onClick={() => setStatus('paid')}
                  className={`flex-1 py-1.5 rounded-lg font-bold text-xs transition cursor-pointer ${
                    status === 'paid'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-[#0b1933] text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-[#1c335c]'
                  }`}
                >
                  PAGO
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Importância
              </label>
              <button
                type="button"
                onClick={() => setIsPrincipal(!isPrincipal)}
                className={`w-full py-1.5 px-3 rounded-lg font-bold text-xs transition cursor-pointer border ${
                  isPrincipal
                    ? 'bg-amber-100 dark:bg-amber-950 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-200'
                    : 'bg-slate-100 dark:bg-[#0b1933] border-slate-200 dark:border-[#1c335c] text-slate-500 dark:text-slate-400'
                }`}
              >
                {isPrincipal ? 'Gasto Principal' : 'Secundário'}
              </button>
            </div>
          </div>

          {/* Parcelamento */}
          <div className="pt-2 border-t border-slate-200 dark:border-[#1a2c4e]">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-slate-700 dark:text-slate-300 font-semibold">Conta parcelada?</span>
              <input
                type="checkbox"
                checked={isInstallment}
                onChange={(e) => setIsInstallment(e.target.checked)}
                className="rounded accent-emerald-600 w-4 h-4 cursor-pointer"
              />
            </div>

            {isInstallment && (
              <div className="grid grid-cols-2 gap-2.5 p-3 bg-slate-50 dark:bg-[#060f21] rounded-xl border border-slate-200 dark:border-[#1a2c4e]">
                <div>
                  <label className="text-[11px] text-slate-500 dark:text-slate-400 block mb-1">Parcela Atual</label>
                  <input
                    type="number"
                    min="1"
                    value={installmentCurrent}
                    onChange={(e) => setInstallmentCurrent(parseInt(e.target.value) || 1)}
                    className="w-full px-2.5 py-1 bg-white dark:bg-[#0b1933] border border-slate-200 dark:border-[#1c335c] rounded-lg text-xs text-slate-900 dark:text-white font-bold"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-500 dark:text-slate-400 block mb-1">Total de Parcelas</label>
                  <input
                    type="number"
                    min="2"
                    value={installmentTotal}
                    onChange={(e) => setInstallmentTotal(parseInt(e.target.value) || 2)}
                    className="w-full px-2.5 py-1 bg-white dark:bg-[#0b1933] border border-slate-200 dark:border-[#1c335c] rounded-lg text-xs text-slate-900 dark:text-white font-bold"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Botões */}
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-[#1a2c4e]">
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
              {editingExpense ? 'Atualizar' : 'Salvar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
