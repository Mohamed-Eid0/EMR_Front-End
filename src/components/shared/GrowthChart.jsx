import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import Icon from './Icon';
import { formatDate } from '../../utils/formatters';
import './GrowthChart.css';

/* GrowthChart — lightweight pure-SVG sparkline.
   Props:
     points: [{ x: ISO date string, y: number|null }]
     unit, label, icon (lucide name)
     valueFormatter?: (n) => string
   No external chart lib; the SVG scales to the container. */
export default function GrowthChart({ points = [], label, unit, icon = 'TrendingUp', valueFormatter }) {
  const { t, i18n } = useTranslation('clinical');
  const lang = i18n.language;

  const series = useMemo(
    () => points.filter((p) => p.y != null && !isNaN(Number(p.y))).map((p) => ({ ...p, y: Number(p.y) })),
    [points],
  );

  const W = 280;
  const H = 92;
  const PAD = { top: 8, right: 8, bottom: 16, left: 8 };

  if (!series.length) {
    return (
      <div className="growth-chart growth-chart-empty">
        <div className="growth-chart-head">
          <Icon name={icon} size="sm" />
          <span>{label}</span>
        </div>
        <p className="growth-chart-empty-text">{t('chart_no_data')}</p>
      </div>
    );
  }

  const ys = series.map((p) => p.y);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const span = Math.max(maxY - minY, 0.0001);
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;

  const xFor = (i) => PAD.left + (series.length === 1 ? innerW / 2 : (i / (series.length - 1)) * innerW);
  const yFor = (v) => PAD.top + innerH - ((v - minY) / span) * innerH;

  const pathD = series
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${xFor(i).toFixed(1)},${yFor(p.y).toFixed(1)}`)
    .join(' ');

  // Area fill — close the path back to the baseline.
  const areaD = series.length > 1
    ? `${pathD} L${xFor(series.length - 1).toFixed(1)},${(H - PAD.bottom).toFixed(1)} L${xFor(0).toFixed(1)},${(H - PAD.bottom).toFixed(1)} Z`
    : '';

  const last = series[series.length - 1];
  const first = series[0];
  const diff = last.y - first.y;
  const trend = diff > 0 ? 'up' : diff < 0 ? 'down' : 'flat';
  const fmt = valueFormatter || ((n) => (Number.isInteger(n) ? n : n.toFixed(1)));

  return (
    <div className="growth-chart">
      <div className="growth-chart-head">
        <Icon name={icon} size="sm" />
        <span className="growth-chart-label">{label}</span>
        <span className={`growth-chart-trend trend-${trend}`}>
          <Icon name={trend === 'up' ? 'TrendingUp' : trend === 'down' ? 'TrendingDown' : 'Minus'} size="xs" />
          {trend !== 'flat' && (
            <span className="tabular-nums">
              {diff > 0 ? '+' : ''}{fmt(diff)}{unit ? ` ${unit}` : ''}
            </span>
          )}
        </span>
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="growth-chart-svg"
        preserveAspectRatio="none"
        aria-label={label}
      >
        <defs>
          <linearGradient id="growth-area" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--brand-400)" stopOpacity="0.35" />
            <stop offset="100%" stopColor="var(--brand-400)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* Baseline */}
        <line
          x1={PAD.left}
          x2={W - PAD.right}
          y1={H - PAD.bottom}
          y2={H - PAD.bottom}
          stroke="var(--border-color)"
          strokeDasharray="3 3"
        />
        {areaD && <path d={areaD} fill="url(#growth-area)" />}
        <path
          d={pathD}
          fill="none"
          stroke="var(--brand-600)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {series.map((p, i) => (
          <g key={i}>
            <circle
              cx={xFor(i)}
              cy={yFor(p.y)}
              r={i === series.length - 1 ? 4 : 2.75}
              fill="var(--bg-primary)"
              stroke="var(--brand-600)"
              strokeWidth={i === series.length - 1 ? 2.5 : 1.5}
            >
              <title>{`${formatDate(p.x, lang)}: ${fmt(p.y)}${unit ? ' ' + unit : ''}`}</title>
            </circle>
          </g>
        ))}
      </svg>
      <div className="growth-chart-foot">
        <span className="growth-chart-foot-date">{formatDate(first.x, lang)}</span>
        <span className="growth-chart-foot-last">
          <bdi>{fmt(last.y)}</bdi>
          {unit && <span className="growth-chart-foot-unit">{unit}</span>}
        </span>
        <span className="growth-chart-foot-date">{formatDate(last.x, lang)}</span>
      </div>
    </div>
  );
}
