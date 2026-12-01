import React, { useState } from 'react';
import { ExpenseItem, PaymentCycle } from '../types/finance';
import { X, FileSpreadsheet, Download, Trash2 } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

interface SpreadsheetImportModalProps {
  isOpen: boolean;
  expenses: ExpenseItem[];
  monthLabel: string;
  onClose: () => void;
  onImport: (newItems: ExpenseItem[]) => void;
  onClearMonth: () => void;
}

export const SpreadsheetImportModal: React.FC<SpreadsheetImportModalProps> = ({
  isOpen,
  expenses,
  monthLabel,
  onClose,
  onImport,
  onClearMonth,
}) => {
  const [pastedText, setPastedText] = useState('');
  const [targetCycle, setTargetCycle] = useState<PaymentCycle>('salary');
  const [parsedPreview, setParsedPreview] = useState<ExpenseItem[]>([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [importSuccess, setImportSuccess] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  if (!isOpen) return null;

  const handleParseText = () => {
    setErrorMsg('');
    if (!pastedText.trim()) {
      setErrorMsg('Cole as linhas da sua planilha para importar.');
      return;
    }

    try {
      const lines = pastedText.trim().split(/\r?\n/);
      const parsed: ExpenseItem[] = [];

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;

        if (line.toLowerCase().includes('descrição') || line.toLowerCase().includes('valor')) {
          continue;
        }

        let cols = line.split('\t');
        if (cols.length < 2) cols = line.split(';');
        if (cols.length < 2) cols = line.split(',');

        if (cols.length >= 2) {
          let date = '';
          let description = 'Despesa Importada';
          let category = 'Outros';
          let amount = 0;
          let status: 'pending' | 'paid' = 'pending';
          let isPrincipal = false;

          if (cols[0].includes('/')) {
            date = cols[0].trim();
            description = cols[1] ? cols[1].trim() : 'Item';
            category = cols[2] ? cols[2].trim() : 'Outros';
            const rawVal = cols.slice(3).find((c) => /\d/.test(c)) || '0';
            amount = parseFloat(rawVal.replace('R$', '').replace(/\./g, '').replace(',', '.').trim()) || 0;
          } else {
            description = cols[0].trim();
            category = cols[1] ? cols[1].trim() : 'Outros';
            const rawVal = cols.slice(2).find((c) => /\d/.test(c)) || cols[1] || '0';
            amount = parseFloat(rawVal.replace('R$', '').replace(/\./g, '').replace(',', '.').trim()) || 0;
          }

          if (line.toLowerCase().includes('pago')) status = 'paid';
          if (line.toLowerCase().includes('principal')) isPrincipal = true;

          if (amount > 0 || description) {
            parsed.push({
              id: 'imp-' + Date.now() + '-' + i,
              cycle: targetCycle,
              date,
              description,
              category,
              amount,
              paidAmount: status === 'paid' ? amount : 0,
              status,
              isPrincipal,
            });
          }
        }
      }

      if (parsed.length === 0) {
        setErrorMsg('Não foi possível identificar as linhas. Copie e cole diretamente do Excel ou CSV.');
      } else {
        setParsedPreview(parsed);
      }
    } catch {
      setErrorMsg('Erro ao processar o texto colado. Verifique os dados.');
    }
  };

  const handleConfirmImport = () => {
    if (parsedPreview.length > 0) {
      onImport(parsedPreview);
      setImportSuccess(true);
      setParsedPreview([]);
      setPastedText('');
      setTimeout(() => {
        setImportSuccess(false);
        onClose();
      }, 1000);
    }
  };

  const handleExportCSV = () => {
    const headers = ['Ciclo', 'Data', 'Descrição', 'Categoria', 'Valor', 'Status', 'Principal'];
    const rows = expenses.map((e) => [
      e.cycle === 'salary' ? 'Salário' : 'Adiantamento',
      e.date,
      `"${e.description.replace(/"/g, '""')}"`,
      `"${e.category.replace(/"/g, '""')}"`,
      e.amount.toFixed(2),
      e.status === 'paid' ? 'PAGO' : 'PENDENTE',
      e.isPrincipal ? 'SIM' : 'NÃO',
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `gastos_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#020814]/75 backdrop-blur-xs">
      <div className="relative w-full max-w-xl rounded-2xl bg-white dark:bg-[#081329] border border-slate-200 dark:border-[#1a2c4e] p-6 text-slate-900 dark:text-slate-100 shadow-xl max-h-[90vh] flex flex-col">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 dark:hover:text-white p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-[#0b1933] transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-[#0b1933] border border-transparent dark:border-[#1c335c] flex items-center justify-center text-slate-700 dark:text-slate-200">
            <FileSpreadsheet className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Importar & Exportar ({monthLabel})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Exporte seus lançamentos em CSV ou importe linhas do Excel para sua conta
            </p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto space-y-4 pr-1 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-slate-50 dark:bg-[#060f21] border border-slate-200 dark:border-[#1a2c4e] rounded-xl">
            <button
              onClick={handleExportCSV}
              className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#0b1933] hover:bg-slate-100 dark:hover:bg-[#102347] border border-slate-200 dark:border-[#1c335c] text-slate-800 dark:text-white font-semibold flex items-center gap-2 cursor-pointer transition"
            >
              <Download className="w-4 h-4 text-slate-500 dark:text-slate-400" />
              <span>Baixar Backup CSV</span>
            </button>

            {!confirmClear ? (
              <button
                onClick={() => setConfirmClear(true)}
                disabled={expenses.length === 0}
                className="px-3 py-2 rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-rose-200 dark:border-rose-900 font-semibold flex items-center gap-1.5 cursor-pointer transition disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Trash2 className="w-4 h-4" />
                <span>Limpar lançamentos de {monthLabel}</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    onClearMonth();
                    setConfirmClear(false);
                    onClose();
                  }}
                  className="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold cursor-pointer"
                >
                  Confirmar exclusão
                </button>
                <button
                  onClick={() => setConfirmClear(false)}
                  className="px-2.5 py-2 rounded-xl text-slate-500 hover:text-slate-800 dark:hover:text-white cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Copiar e Colar Linhas da Planilha (Ctrl+V)
              </label>
              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-slate-500 dark:text-slate-400">Destino:</span>
                <select
                  value={targetCycle}
                  onChange={(e) => setTargetCycle(e.target.value as PaymentCycle)}
                  className="bg-slate-100 dark:bg-[#0b1933] border border-slate-200 dark:border-[#1c335c] rounded-lg px-2 py-1 text-xs font-semibold text-slate-900 dark:text-white"
                >
                  <option value="salary">5º Dia Útil (Salário)</option>
                  <option value="advance">Dia 20 (Adiantamento)</option>
                </select>
              </div>
            </div>

            <textarea
              rows={4}
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              placeholder="Cole aqui as linhas selecionadas no Excel ou CSV..."
              className="w-full p-3 rounded-xl bg-slate-50 dark:bg-[#0b1933] border border-slate-200 dark:border-[#1c335c] text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500"
            />

            <button
              onClick={handleParseText}
              className="w-full mt-2 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-[#132a52] dark:hover:bg-[#1a386d] border border-transparent dark:border-[#2a4575] text-white font-semibold transition cursor-pointer"
            >
              Processar Linhas
            </button>
          </div>

          {errorMsg && (
            <div className="p-3 bg-rose-50 dark:bg-rose-950 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 rounded-xl text-xs font-medium">
              {errorMsg}
            </div>
          )}

          {parsedPreview.length > 0 && (
            <div className="p-3.5 bg-slate-50 dark:bg-[#060f21] rounded-xl border border-slate-200 dark:border-[#1a2c4e]">
              <div className="flex justify-between items-center mb-2 font-bold">
                <span className="text-emerald-600 dark:text-emerald-400">{parsedPreview.length} conta(s) detectada(s)</span>
                <span className="font-num">{formatCurrency(parsedPreview.reduce((s, i) => s + i.amount, 0))}</span>
              </div>

              <button
                onClick={handleConfirmImport}
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition cursor-pointer"
              >
                Confirmar e salvar
              </button>
            </div>
          )}

          {importSuccess && (
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 rounded-xl text-center font-semibold">
              Despesas salvas no banco com sucesso!
            </div>
          )}
        </div>

        <div className="pt-3 border-t border-slate-200 dark:border-[#1a2c4e] flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
