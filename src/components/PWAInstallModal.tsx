import React, { useState } from 'react';
import { X, Check, Smartphone } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallModal: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showModal, setShowModal] = useState(false);
  const [installSuccess, setInstallSuccess] = useState(false);

  if (isInstalled) {
    return (
      <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 whitespace-nowrap shrink-0">
        <Check className="w-3.5 h-3.5" />
        <span>App instalado</span>
      </span>
    );
  }

  const handleInstallClick = async () => {
    if (isInstallable) {
      const ok = await install();
      if (ok) {
        setInstallSuccess(true);
        setTimeout(() => setInstallSuccess(false), 4000);
      }
    } else {
      setShowModal(true);
    }
  };

  return (
    <>
      <button
        onClick={handleInstallClick}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-white dark:bg-[#081329] hover:bg-slate-50 dark:hover:bg-[#0b1933] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-[#1a2c4e] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        title="Instalar no celular ou computador"
      >
        <Smartphone className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
        <span className="hidden sm:inline">Instalar app</span>
      </button>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#020814]/75">
          <div className="relative w-full max-w-sm rounded-xl bg-white dark:bg-[#081329] border border-slate-200 dark:border-[#1a2c4e] p-6 shadow-lg text-slate-900 dark:text-slate-100">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 dark:hover:text-white p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-[#0b1933] transition-colors cursor-pointer"
              aria-label="Fechar"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-1">
              Instalar no celular
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Acesse o FluxoFin direto da tela inicial do seu aparelho.
            </p>

            {isIOS ? (
              <div className="space-y-3 bg-slate-50 dark:bg-[#060f21] p-4 rounded-lg border border-slate-200 dark:border-[#1a2c4e] text-xs text-slate-700 dark:text-slate-300">
                <p className="font-semibold text-slate-900 dark:text-white">
                  No iPhone (Safari):
                </p>
                <div className="flex items-start gap-2.5">
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">1.</span>
                  <div>Toque em <strong>Compartilhar</strong> na barra inferior do Safari.</div>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">2.</span>
                  <div>Role a lista e selecione <strong>Adicionar à Tela de Início</strong>.</div>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">3.</span>
                  <div>Confirme tocando em <strong>Adicionar</strong>.</div>
                </div>
              </div>
            ) : (
              <div className="space-y-3 bg-slate-50 dark:bg-[#060f21] p-4 rounded-lg border border-slate-200 dark:border-[#1a2c4e] text-xs text-slate-700 dark:text-slate-300">
                <p className="font-semibold text-slate-900 dark:text-white">
                  No Android ou Chrome:
                </p>
                <p>
                  Abra o menu do navegador e toque em <strong>Instalar aplicativo</strong> ou <strong>Adicionar à tela inicial</strong>.
                </p>
                {isInstallable && (
                  <button
                    onClick={() => {
                      install();
                      setShowModal(false);
                    }}
                    className="w-full mt-2 py-2 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition-colors cursor-pointer"
                  >
                    Instalar agora
                  </button>
                )}
              </div>
            )}

            <button
              onClick={() => setShowModal(false)}
              className="mt-4 w-full py-2 text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors cursor-pointer"
            >
              Fechar
            </button>
          </div>
        </div>
      )}

      {installSuccess && (
        <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 bg-emerald-600 text-white px-4 py-2.5 rounded-lg text-xs font-medium shadow-md">
          <Check className="w-4 h-4" />
          <span>Aplicativo instalado com sucesso.</span>
        </div>
      )}
    </>
  );
};
