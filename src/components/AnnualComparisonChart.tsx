import React, { useState } from 'react';
import { formatCurrency } from '../utils/formatters';
import { InvestmentMonth } from '../types/finance';

export interface MonthlyBreakdownEntry {
  total: number;
  paid: number;
  pending: number;
  salary: number;
  advance: number;
}

type ChartView = 'terminal' | 'bars';

interface AnnualComparisonChartProps {
  currentNetSalary: number;
  currentAdvance: number;
  currentExpenses: number;
  monthlyBreakdown: Record<number, MonthlyBreakdownEntry>;
  investments: InvestmentMonth[];
  selectedMonthIndex: number;
  selectedYear: number;
  onSelectMonth?: (monthIdx: number) => void;
  onOpenPayroll?: () => void;
  onOpenNewTransaction?: () => void;
}

const MONTHS_META = [
  { shortName: 'Jan', fullName: 'Janeiro' },
  { shortName: 'Fev', fullName: 'Fevereiro' },
  { shortName: 'Mar', fullName: 'Março' },
  { shortName: 'Abr', fullName: 'Abril' },
  { shortName: 'Mai', fullName: 'Maio' },
  { shortName: 'Jun', fullName: 'Junho' },
  { shortName: 'Jul', fullName: 'Julho' },
  { shortName: 'Ago', fullName: 'Agosto' },
  { shortName: 'Set', fullName: 'Setembro' },
  { shortName: 'Out', fullName: 'Outubro' },
  { shortName: 'Nov', fullName: 'Novembro' },
  { shortName: 'Dez', fullName: 'Dezembro' },
];

function formatAxisValue(val: number): string {
  const abs = Math.abs(val);
  const sign = val < 0 ? '-' : '';
  if (abs === 0) return 'R$ 0';
  if (abs >= 1000) {
    const k = abs / 1000;
    const formatted = Number.isInteger(k)
      ? k.toString()
      : k.toFixed(1).replace('.', ',');
    return `${sign}R$ ${formatted}k`;
  }
  return `${sign}R$ ${Math.round(abs).toLocaleString('pt-BR')}`;
}

export const AnnualComparisonChart: React.FC<AnnualComparisonChartProps> = ({
  currentNetSalary,
  currentAdvance,
  currentExpenses,
  monthlyBreakdown,
  investments,
  selectedMonthIndex,
  selectedYear,
  onSelectMonth,
  onOpenPayroll,
  onOpenNewTransaction,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [view, setView] = useState<ChartView>('terminal');

  const monthlyIncome = Math.max(0, currentNetSalary + currentAdvance);

  const cdbByMonth: Record<number, number> = {};
  investments.forEach((inv) => {
    if (inv.yearRef === selectedYear && inv.monthNumber) {
      cdbByMonth[inv.monthNumber] =
        (cdbByMonth[inv.monthNumber] || 0) + (inv.realContribution || 0);
    }
  });

  const monthsData = MONTHS_META.map((meta, idx) => {
    const m = idx + 1;
    const row = monthlyBreakdown[m];
    const expense = idx === selectedMonthIndex ? currentExpenses : row?.total || 0;
    const paid = row?.paid || 0;
    const pending = row?.pending || 0;
    const salaryCycle = row?.salary || 0;
    const advanceCycle = row?.advance || 0;
    const revenue = monthlyIncome;
    const balance = revenue - expense;
    const committedPct =
      revenue > 0
        ? Math.min(135, Math.round((expense / revenue) * 100))
        : expense > 0
        ? 100
        : 0;
    const invested = cdbByMonth[m] || 0;

    return {
      shortName: meta.shortName,
      fullName: meta.fullName,
      revenue,
      expense,
      paid,
      pending,
      salaryCycle,
      advanceCycle,
      balance,
      committedPct,
      invested,
    };
  });

  const annualRevenue = monthsData.reduce((sum, m) => sum + m.revenue, 0);
  const annualExpense = monthsData.reduce((sum, m) => sum + m.expense, 0);
  const hasAnyData = annualRevenue > 0 || annualExpense > 0;

  const rawMax = Math.max(
    0,
    ...monthsData.map((m) => Math.max(m.revenue, m.expense, m.paid))
  );
  const stepUnit = rawMax <= 1500 ? 500 : 1000;
  const maxVal = rawMax > 0 ? Math.ceil(rawMax / stepUnit) * stepUnit : 4000;
  const yTicks = [maxVal, maxVal * 0.75, maxVal * 0.5, maxVal * 0.25, 0];

  const activeIdx = hoveredIdx !== null ? hoveredIdx : selectedMonthIndex;
  const activeMonth = monthsData[activeIdx] || monthsData[0];

  // Mapeia valor monetário para coordenada Y (0 topo -> 100 base)
  const getMainY = (val: number) => {
    const clamped = Math.max(0, Math.min(maxVal, val));
    return 100 - (clamped / maxVal) * 100;
  };

  // Mapeia % comprometida (0%..135%) para a faixa média-inferior (28%..92% do canvas)
  const getPressureY = (pct: number) => {
    const clamped = Math.max(0, Math.min(135, pct));
    return 90 - (clamped / 135) * 48;
  };

  // Linha superior azul-ciano brilhante (Teto de receita / movimento máximo do mês)
  const ceilingPoints = monthsData.map((m, idx) => {
    const x = ((idx + 0.5) / 12) * 100;
    const ceilingVal = Math.max(m.revenue, m.expense);
    const y = getMainY(ceilingVal);
    return { x, y };
  });

  const ceilingLinePoints = [
    `0,${ceilingPoints[0].y}`,
    ...ceilingPoints.map((p) => `${p.x},${p.y}`),
    `100,${ceilingPoints[ceilingPoints.length - 1].y}`,
  ].join(' ');

  // Linha secundária lilás/gelo (% comprometida da renda)
  const pressureLinePoints = monthsData
    .map((m, idx) => {
      const x = ((idx + 0.5) / 12) * 100;
      const y = getPressureY(m.committedPct);
      return `${x},${y}`;
    })
    .join(' ');

  // Gerar 60 ticks finos (5 marcos intra-mês por mês: 5º dia útil, contas pagas, adiantamento, pendências, fechamento)
  // Determinístico a partir dos valores reais de cada mês
  const spectrumTicks = monthsData.flatMap((m, mIdx) => {
    const prev = monthsData[Math.max(0, mIdx - 1)];
    const next = monthsData[Math.min(11, mIdx + 1)];
    const hasActivity = m.revenue > 0 || m.expense > 0;
    if (!hasActivity) return [];

    const baseBalance = Math.max(0, m.balance);
    const stepValues = [
      // Marco 1: Entrada 5º dia útil + transição do mês anterior
      {
        high: Math.max(m.revenue, prev.revenue),
        low: Math.min(m.salaryCycle || m.expense * 0.65, m.revenue * 0.92),
        close: m.revenue - (m.salaryCycle || m.expense * 0.55),
      },
      // Marco 2: Execução paga
      {
        high: Math.max(m.revenue * 0.94, m.paid),
        low: Math.min(m.paid, m.expense * 0.8),
        close: Math.max(0, m.revenue - m.paid),
      },
      // Marco 3: Dia 20 (Adiantamento + ponto central do mês)
      {
        high: Math.max(m.revenue, m.expense),
        low: Math.min(m.expense, m.revenue * 0.72),
        close: baseBalance,
      },
      // Marco 4: Pressão de pendentes
      {
        high: Math.max(m.expense, m.revenue * 0.88),
        low: Math.min(m.pending > 0 ? m.pending : m.expense * 0.5, m.expense),
        close: Math.max(0, m.revenue - m.expense * 0.9),
      },
      // Marco 5: Fechamento para o próximo mês
      {
        high: Math.max(m.revenue, next.expense * 0.85),
        low: Math.min(m.expense, next.expense || m.expense),
        close: baseBalance,
      },
    ];

    return stepValues.map((step, sIdx) => {
      const subX = ((mIdx + (sIdx + 0.5) / 5) / 12) * 100;
      const topPct = getMainY(Math.max(step.high, step.low));
      const bottomPct = getMainY(Math.min(step.high, step.low));
      const closePct = getMainY(step.close);

      // Paleta fiel à referência: verde-ciano para folga, dourado para atenção, rosa-magenta para pressão/déficit
      let color = '#2dd4bf'; // verde-ciano
      if (m.committedPct > 100 || m.balance < 0) {
        color = sIdx % 2 === 0 ? '#f43f5e' : '#fb923c';
      } else if (m.committedPct >= 75) {
        color = sIdx % 2 === 0 ? '#fbbf24' : '#e879f9';
      } else if (sIdx === 1 || sIdx === 3) {
        color = '#fbbf24';
      } else if (sIdx === 4) {
        color = '#38bdf8';
      }

      return {
        key: `${mIdx}-${sIdx}`,
        x: subX,
        top: topPct,
        height: Math.max(3, bottomPct - topPct),
        closeY: closePct,
        color,
        isHoveredMonth: mIdx === activeIdx,
      };
    });
  });

  return (
    <section className="rounded-xl border border-slate-200 dark:border-[#1a2c4e] bg-white dark:bg-[#081329] p-4 sm:p-5">
      {/* Cabeçalho Externo */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Evolução financeira em {selectedYear}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-num">
            Entradas {formatCurrency(annualRevenue)} · Lançamentos {formatCurrency(annualExpense)}
          </p>
        </div>

        <div className="inline-flex rounded-lg bg-slate-100 dark:bg-[#0b1933] p-0.5 border border-slate-200 dark:border-[#1c335c] text-xs">
          <button
            type="button"
            onClick={() => setView('terminal')}
            className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              view === 'terminal'
                ? 'bg-white dark:bg-[#132a52] font-semibold text-slate-900 dark:text-white shadow-2xs'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Painel Financeiro
          </button>
          <button
            type="button"
            onClick={() => setView('bars')}
            className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              view === 'bars'
                ? 'bg-white dark:bg-[#132a52] font-semibold text-slate-900 dark:text-white shadow-2xs'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Barras Simples
          </button>
        </div>
      </div>

      {view === 'terminal' ? (
        <div className="rounded-lg border border-[#1a2c4e] bg-[#040a18] text-slate-100 overflow-hidden select-none">
          {/* Barra Superior com Números do Mês em Foco */}
          <div className="px-4 py-2.5 border-b border-[#142544] bg-[#071124] flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-num">
              <span className="font-sans font-semibold text-white">
                {activeMonth.fullName} {selectedYear}
              </span>
              <span className="text-slate-400">
                Receita{' '}
                <strong className="text-sky-400">{formatCurrency(activeMonth.revenue)}</strong>
              </span>
              <span className="text-slate-400">
                Despesa{' '}
                <strong className="text-rose-400">{formatCurrency(activeMonth.expense)}</strong>
              </span>
              <span className="text-slate-400">
                Pago{' '}
                <strong className="text-slate-200">{formatCurrency(activeMonth.paid)}</strong>
              </span>
              <span className="text-slate-400">
                Saldo{' '}
                <strong
                  className={
                    activeMonth.balance >= 0 ? 'text-teal-300' : 'text-rose-400'
                  }
                >
                  {activeMonth.balance >= 0 ? '+' : ''}
                  {formatCurrency(activeMonth.balance)}
                </strong>
              </span>
            </div>

            <span className="text-[11px] font-num text-amber-300 font-medium">
              Comprometido: {activeMonth.committedPct}%
            </span>
          </div>

          {/* Legenda Clara */}
          <div className="px-4 py-2 border-b border-[#10203d] flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[11px] text-slate-300 bg-[#050e20]">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-3 rounded-[2px] bg-gradient-to-b from-teal-300 to-cyan-700 inline-block" />
              <span>Saldo livre positivo</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-3 rounded-[2px] bg-gradient-to-b from-rose-400 to-rose-800 inline-block" />
              <span>Mês no limite / déficit</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-0.5 bg-sky-400 inline-block shadow-[0_0_6px_rgba(56,189,248,0.8)]" />
              <span>Teto de receita</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-0.5 bg-purple-400 inline-block" />
              <span>% da renda usada</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-0.5 h-3 bg-amber-400 inline-block" />
              <span>Oscilação de gastos no ciclo</span>
            </div>
          </div>

          {/* Palco Principal */}
          <div className="relative p-3 sm:p-4 bg-[radial-gradient(ellipse_at_50%_100%,rgba(20,184,166,0.12)_0%,rgba(244,63,94,0.06)_45%,rgba(4,10,24,1)_85%)]">
            <div className="flex">
              {/* Viewport Gráfico + Base Digital */}
              <div className="relative flex-1 min-w-0">
                <div className="relative h-64 sm:h-72 overflow-hidden">
                  {/* Grade Gradiente Azul -> Magenta sutil ao fundo */}
                  {yTicks.map((_, idx) => {
                    const lineColor =
                      idx <= 1
                        ? 'border-[#163668]'
                        : idx === 2
                        ? 'border-[#222f5e]'
                        : 'border-[#381d46]';
                    return (
                      <div
                        key={`h-${idx}`}
                        className={`absolute inset-x-0 border-t ${lineColor} pointer-events-none`}
                        style={{ top: `${(idx / (yTicks.length - 1)) * 100}%` }}
                      />
                    );
                  })}

                  <div className="absolute inset-0 grid grid-cols-12 pointer-events-none">
                    {monthsData.map((m) => (
                      <div
                        key={m.shortName}
                        className="border-r border-[#12264a]/80 last:border-r-0 h-full"
                      />
                    ))}
                  </div>

                  {/* Camada Vetorial: Teto Ciano + Linha Lilás + Espectro de Ticks Finos */}
                  {hasAnyData && (
                    <svg
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                      className="absolute inset-0 w-full h-full pointer-events-none z-10 overflow-visible"
                    >
                      <defs>
                        <filter id="cyanGlow" x="-10%" y="-10%" width="120%" height="120%">
                          <feGaussianBlur stdDeviation="0.6" result="blur" />
                          <feMerge>
                            <feMergeNode in="blur" />
                            <feMergeNode in="SourceGraphic" />
                          </feMerge>
                        </filter>
                      </defs>

                      {/* Ticks finos coloridos de oscilação intra-mês */}
                      {spectrumTicks.map((tick) => (
                        <g key={tick.key} opacity={tick.isHoveredMonth ? 1 : 0.88}>
                          <line
                            x1={tick.x}
                            y1={tick.top}
                            x2={tick.x}
                            y2={tick.top + tick.height}
                            stroke={tick.color}
                            strokeWidth={tick.isHoveredMonth ? 1.8 : 1.25}
                            vectorEffect="non-scaling-stroke"
                          />
                          <line
                            x1={tick.x - 0.35}
                            y1={tick.closeY}
                            x2={tick.x + 0.35}
                            y2={tick.closeY}
                            stroke={tick.color}
                            strokeWidth={1.5}
                            vectorEffect="non-scaling-stroke"
                          />
                        </g>
                      ))}

                      {/* Linha Lilás (% Comprometido) */}
                      <polyline
                        fill="none"
                        stroke="#c084fc"
                        strokeWidth={1.35}
                        strokeOpacity={0.85}
                        vectorEffect="non-scaling-stroke"
                        strokeLinejoin="round"
                        points={pressureLinePoints}
                      />

                      {/* Linha Brilhante Azul-Ciano (Teto de Receita / Movimento) */}
                      <polyline
                        fill="none"
                        stroke="#38bdf8"
                        strokeWidth={1.75}
                        vectorEffect="non-scaling-stroke"
                        strokeLinejoin="round"
                        filter="url(#cyanGlow)"
                        points={ceilingLinePoints}
                      />
                    </svg>
                  )}

                  {/* Colunas Segmentadas Luminosas na Base (12 Meses Interativos) */}
                  <div className="relative z-20 h-full grid grid-cols-12 items-end">
                    {monthsData.map((item, idx) => {
                      const isHovered = idx === hoveredIdx;
                      const isSelected = idx === selectedMonthIndex;
                      const isActive = isHovered || (hoveredIdx === null && isSelected);
                      const hasMonthActivity = item.revenue > 0 || item.expense > 0;

                      const isDeficitOrTight =
                        item.balance < 0 || item.committedPct >= 85;
                      // Altura da coluna segmentada proporcional à receita/despesa dentro do gráfico
                      const pillarBaseVal =
                        item.balance > 0
                          ? Math.max(item.balance, item.revenue * 0.25)
                          : item.expense;
                      const pillarHeightPct = hasMonthActivity
                        ? Math.max(10, Math.min(62, (pillarBaseVal / maxVal) * 62))
                        : 0;

                      // Segunda mini-coluna discreta ao lado para volume gasto/pago
                      const secondaryHeightPct =
                        hasMonthActivity && item.expense > 0
                          ? Math.max(6, Math.min(48, (item.expense / maxVal) * 48))
                          : 0;

                      return (
                        <div
                          key={item.shortName}
                          onMouseEnter={() => setHoveredIdx(idx)}
                          onMouseLeave={() => setHoveredIdx(null)}
                          onClick={() => {
                            setHoveredIdx(idx);
                            onSelectMonth?.(idx);
                          }}
                          className={`relative h-full flex items-end justify-center gap-0.5 px-1 cursor-pointer transition-colors ${
                            isActive ? 'bg-sky-400/10' : 'hover:bg-sky-400/5'
                          }`}
                        >
                          {hasMonthActivity && (
                            <>
                              {/* Coluna Principal Segmentada */}
                              <div
                                className={`relative w-3 sm:w-4 rounded-t-[2px] transition-all duration-200 overflow-hidden ${
                                  isDeficitOrTight
                                    ? 'bg-gradient-to-b from-rose-300 via-rose-500 to-rose-900 shadow-[0_0_12px_rgba(244,63,94,0.4)]'
                                    : 'bg-gradient-to-b from-teal-200 via-teal-500 to-cyan-900 shadow-[0_0_12px_rgba(20,184,166,0.38)]'
                                } ${isActive ? 'ring-1 ring-white/80 brightness-110' : ''}`}
                                style={{ height: `${pillarHeightPct}%` }}
                              >
                                {/* Linhas de segmentação horizontal estilo blocos empilhados */}
                                <div
                                  className="absolute inset-0 pointer-events-none opacity-45"
                                  style={{
                                    backgroundImage:
                                      'repeating-linear-gradient(to bottom, transparent 0px, transparent 6px, rgba(4,10,24,0.85) 6px, rgba(4,10,24,0.85) 8px)',
                                  }}
                                />
                                {/* Topo luminoso */}
                                <div
                                  className={`absolute inset-x-0 top-0 h-[2px] ${
                                    isDeficitOrTight ? 'bg-rose-200' : 'bg-teal-100'
                                  }`}
                                />
                              </div>

                              {/* Coluna Secundária (Gastos do Mês) */}
                              {secondaryHeightPct > 0 && (
                                <div
                                  className={`relative w-1.5 sm:w-2 rounded-t-[2px] transition-all duration-200 overflow-hidden opacity-85 ${
                                    item.expense > item.revenue
                                      ? 'bg-gradient-to-b from-amber-300 to-rose-800'
                                      : 'bg-gradient-to-b from-sky-300 to-blue-900'
                                  }`}
                                  style={{ height: `${secondaryHeightPct}%` }}
                                >
                                  <div
                                    className="absolute inset-0 pointer-events-none opacity-45"
                                    style={{
                                      backgroundImage:
                                        'repeating-linear-gradient(to bottom, transparent 0px, transparent 6px, rgba(4,10,24,0.85) 6px, rgba(4,10,24,0.85) 8px)',
                                    }}
                                  />
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Tooltip Flutuante */}
                  {hoveredIdx !== null && (
                    <div
                      className="pointer-events-none absolute top-2 z-30 bg-[#08152e]/95 border border-[#2a4a80] rounded-lg px-3.5 py-2.5 shadow-xl text-xs min-w-[205px]"
                      style={{
                        left:
                          hoveredIdx <= 2
                            ? '8px'
                            : hoveredIdx >= 9
                            ? 'auto'
                            : `${((hoveredIdx + 0.5) / 12) * 100}%`,
                        right: hoveredIdx >= 9 ? '8px' : 'auto',
                        transform:
                          hoveredIdx > 2 && hoveredIdx < 9
                            ? 'translateX(-50%)'
                            : undefined,
                      }}
                    >
                      <div className="font-semibold text-white mb-1.5 pb-1 border-b border-[#1c335c] flex items-center justify-between gap-3">
                        <span>
                          {activeMonth.fullName} {selectedYear}
                        </span>
                        {activeMonth.invested > 0 && (
                          <span className="text-[11px] font-num text-teal-300">
                            CDB {formatCurrency(activeMonth.invested)}
                          </span>
                        )}
                      </div>
                      <div className="space-y-1 font-num">
                        <div className="flex justify-between gap-4">
                          <span className="font-sans text-slate-400">Receitas</span>
                          <span className="font-semibold text-sky-400">
                            {formatCurrency(activeMonth.revenue)}
                          </span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="font-sans text-slate-400">Despesas</span>
                          <span className="font-semibold text-rose-400">
                            {formatCurrency(activeMonth.expense)}
                          </span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="font-sans text-slate-400">Já pago</span>
                          <span className="text-slate-200">
                            {formatCurrency(activeMonth.paid)}
                          </span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="font-sans text-slate-400">Comprometido</span>
                          <span className="text-purple-300">{activeMonth.committedPct}%</span>
                        </div>
                        <div className="flex justify-between gap-4 pt-1 border-t border-[#1c335c]">
                          <span className="font-sans font-medium text-slate-200">Saldo</span>
                          <span
                            className={`font-bold ${
                              activeMonth.balance >= 0 ? 'text-teal-300' : 'text-rose-400'
                            }`}
                          >
                            {activeMonth.balance >= 0 ? '+' : ''}
                            {formatCurrency(activeMonth.balance)}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Estado Vazio Acionável */}
                  {!hasAnyData && (
                    <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#040a18]/85 text-center px-4">
                      <p className="text-xs font-medium text-slate-200">
                        Configure seu holerite ou lance contas em {selectedYear} para ativar o painel.
                      </p>
                      <div className="flex flex-wrap items-center justify-center gap-2 mt-3">
                        {onOpenPayroll && (
                          <button
                            type="button"
                            onClick={onOpenPayroll}
                            className="px-3 py-1.5 rounded-lg border border-[#2a4575] bg-[#0b1933] hover:bg-[#122647] text-xs font-semibold text-slate-100 cursor-pointer"
                          >
                            Configurar holerite
                          </button>
                        )}
                        {onOpenNewTransaction && (
                          <button
                            type="button"
                            onClick={onOpenNewTransaction}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
                          >
                            Lançar primeira conta
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Base Digital Estilizada com Reflexo Sutil */}
                <div className="relative border-t border-[#29528f] bg-[#07132b] py-1 px-0.5">
                  <div className="grid grid-cols-12 gap-px">
                    {monthsData.map((item, idx) => {
                      const isActive = idx === activeIdx;
                      const isDeficit = item.balance < 0 || item.committedPct >= 85;
                      return (
                        <div
                          key={`floor-${item.shortName}`}
                          className={`h-1.5 rounded-xs transition-opacity ${
                            item.revenue > 0 || item.expense > 0
                              ? isDeficit
                                ? 'bg-rose-500/45'
                                : 'bg-teal-400/45'
                              : 'bg-[#102347]'
                          } ${isActive ? 'opacity-100' : 'opacity-65'}`}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* Eixo X: Jan..Dez */}
                <div className="grid grid-cols-12 pt-2">
                  {monthsData.map((item, idx) => {
                    const isActive = idx === activeIdx;
                    return (
                      <button
                        key={item.shortName}
                        type="button"
                        onClick={() => onSelectMonth?.(idx)}
                        className={`text-center text-[11px] font-num cursor-pointer transition-colors ${
                          isActive
                            ? 'font-bold text-sky-400'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {item.shortName}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Eixo Y à Direita */}
              <div className="hidden sm:flex flex-col shrink-0 w-16 pl-2.5 text-[10px] font-num text-slate-400">
                <div className="h-64 sm:h-72 flex flex-col justify-between text-right">
                  {yTicks.map((tick, idx) => (
                    <span key={idx} className="leading-none">
                      {formatAxisValue(tick)}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Visão Alternativa: Barras Simples */
        <div>
          <div className="flex flex-wrap items-center gap-5 mb-4 text-xs text-slate-600 dark:text-slate-300">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-xs bg-blue-600 inline-block" />
              <span>Receitas</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-xs bg-rose-500 inline-block" />
              <span>Despesas</span>
            </div>
          </div>

          <div className="flex">
            <div className="flex flex-col justify-between pr-3 pb-7 text-[11px] font-num text-slate-400 dark:text-slate-500 text-right select-none shrink-0 w-20 h-60">
              {yTicks.map((tick, i) => (
                <span key={i} className="leading-none">
                  {formatAxisValue(tick)}
                </span>
              ))}
            </div>

            <div className="relative flex-1 min-w-0 flex flex-col">
              <div className="relative h-[212px]">
                {yTicks.map((tick, idx) => (
                  <div
                    key={idx}
                    className={`absolute inset-x-0 pointer-events-none ${
                      tick === 0
                        ? 'border-t border-slate-300 dark:border-[#1c335c]'
                        : 'border-t border-dashed border-slate-200/80 dark:border-[#122647]'
                    }`}
                    style={{ top: `${(idx / (yTicks.length - 1)) * 100}%` }}
                  />
                ))}

                <div className="relative z-10 h-full grid grid-cols-12 gap-1 sm:gap-2">
                  {monthsData.map((item, idx) => {
                    const revH = item.revenue > 0 ? Math.max(2, (item.revenue / maxVal) * 100) : 0;
                    const expH = item.expense > 0 ? Math.max(2, (item.expense / maxVal) * 100) : 0;
                    const isActive = idx === activeIdx;

                    return (
                      <div
                        key={item.shortName}
                        onMouseEnter={() => setHoveredIdx(idx)}
                        onMouseLeave={() => setHoveredIdx(null)}
                        onClick={() => onSelectMonth?.(idx)}
                        className={`h-full flex items-end justify-center gap-0.5 sm:gap-1 px-0.5 rounded-t cursor-pointer transition-colors ${
                          isActive ? 'bg-slate-100/80 dark:bg-[#0b1933]' : 'hover:bg-slate-50 dark:hover:bg-[#0b1933]/60'
                        }`}
                      >
                        <div
                          className="w-2.5 sm:w-3.5 bg-blue-600 rounded-t-xs transition-all duration-200"
                          style={{ height: `${revH}%` }}
                        />
                        <div
                          className="w-2.5 sm:w-3.5 bg-rose-500 rounded-t-xs transition-all duration-200"
                          style={{ height: `${expH}%` }}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="h-7 grid grid-cols-12 gap-1 sm:gap-2 pt-2">
                {monthsData.map((item, idx) => (
                  <button
                    key={item.shortName}
                    type="button"
                    onClick={() => onSelectMonth?.(idx)}
                    className={`text-center text-[11px] cursor-pointer ${
                      idx === activeIdx
                        ? 'font-bold text-slate-900 dark:text-white'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {item.shortName}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
