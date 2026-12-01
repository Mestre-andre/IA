import React from 'react';
import { formatCurrency } from '../utils/formatters';

export interface DonutSegment {
  label: string;
  value: number;
  color: string;
}

interface DonutChartProps {
  segments: DonutSegment[];
  size?: number;
  strokeWidth?: number;
  centerText?: string;
  centerSubtext?: string;
  activeIndex?: number | null;
  onHoverSegment?: (index: number | null) => void;
}

function polarToCartesian(cx: number, cy: number, radius: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

function describeArc(
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  startAngle: number,
  endAngle: number
): string {
  const outerStart = polarToCartesian(cx, cy, outerR, startAngle);
  const outerEnd = polarToCartesian(cx, cy, outerR, endAngle);
  const innerEnd = polarToCartesian(cx, cy, innerR, endAngle);
  const innerStart = polarToCartesian(cx, cy, innerR, startAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;

  return [
    `M ${outerStart.x} ${outerStart.y}`,
    `A ${outerR} ${outerR} 0 ${largeArc} 1 ${outerEnd.x} ${outerEnd.y}`,
    `L ${innerEnd.x} ${innerEnd.y}`,
    `A ${innerR} ${innerR} 0 ${largeArc} 0 ${innerStart.x} ${innerStart.y}`,
    'Z',
  ].join(' ');
}

export const DonutChart: React.FC<DonutChartProps> = ({
  segments,
  size = 184,
  strokeWidth = 24,
  centerText,
  centerSubtext,
  activeIndex = null,
  onHoverSegment,
}) => {
  const positiveSegments = segments.filter((s) => s.value > 0);
  const total = positiveSegments.reduce((sum, s) => sum + s.value, 0);
  const cx = size / 2;
  const cy = size / 2;
  const baseOuterR = size / 2 - 8;
  const baseInnerR = baseOuterR - strokeWidth;

  if (total <= 0) {
    return (
      <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <circle
            cx={cx}
            cy={cy}
            r={(baseOuterR + baseInnerR) / 2}
            fill="none"
            stroke="currentColor"
            className="text-slate-100 dark:text-[#142544]"
            strokeWidth={strokeWidth}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-4">
          <span className="text-[11px] text-slate-400 dark:text-slate-500">Sem dados</span>
          <span className="text-sm font-bold text-slate-500 dark:text-slate-400 font-num mt-0.5">
            {formatCurrency(0)}
          </span>
        </div>
      </div>
    );
  }

  const gapDeg = positiveSegments.length > 1 ? 3 : 10;
  let runningAngle = 0;

  const activeSegment =
    activeIndex !== null && segments[activeIndex] && segments[activeIndex].value > 0
      ? segments[activeIndex]
      : null;

  const activePct = activeSegment
    ? Math.round((activeSegment.value / total) * 100)
    : null;

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0 select-none donut-hover-pause"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="animate-donut-spin will-change-transform"
      >
        {/* Anel orbital interno discreto para evidenciar a rotação contínua */}
        <circle
          cx={cx}
          cy={cy}
          r={baseInnerR - 3}
          fill="none"
          stroke="currentColor"
          strokeDasharray="4 6"
          className="text-slate-200 dark:text-[#1f3b6e]"
          strokeWidth={1.25}
        />

        {segments.map((segment, index) => {
          if (segment.value <= 0) return null;
          const rawSweep = (segment.value / total) * 360;
          const startAngle = runningAngle + gapDeg / 2;
          const endAngle = Math.max(
            startAngle + 1.5,
            runningAngle + rawSweep - gapDeg / 2
          );
          runningAngle += rawSweep;

          const isActive = activeIndex === index;
          const isDimmed = activeIndex !== null && !isActive;
          const outerR = isActive ? baseOuterR + 4 : baseOuterR;
          const innerR = isActive ? baseInnerR - 1 : baseInnerR;

          return (
            <path
              key={segment.label}
              d={describeArc(cx, cy, outerR, innerR, startAngle, endAngle)}
              fill={segment.color}
              opacity={isDimmed ? 0.3 : 1}
              className="transition-opacity duration-150 cursor-pointer"
              onMouseEnter={() => onHoverSegment?.(index)}
              onMouseLeave={() => onHoverSegment?.(null)}
            />
          );
        })}
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-5">
        {activeSegment ? (
          <>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate max-w-[104px]">
              {activeSegment.label}
            </span>
            <span className="text-sm font-bold text-slate-900 dark:text-white font-num mt-0.5">
              {formatCurrency(activeSegment.value)}
            </span>
            <span className="text-[11px] font-semibold font-num text-slate-500 dark:text-slate-400">
              {activePct}%
            </span>
          </>
        ) : (
          <>
            {centerSubtext && (
              <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                {centerSubtext}
              </span>
            )}
            {centerText && (
              <span className="text-sm font-bold text-slate-900 dark:text-white font-num mt-0.5">
                {centerText}
              </span>
            )}
          </>
        )}
      </div>
    </div>
  );
};
