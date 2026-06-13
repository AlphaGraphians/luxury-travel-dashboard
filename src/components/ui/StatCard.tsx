// ─── Stat Card ────────────────────────────────────────────────────────────────

import type { ReactNode } from 'react';

interface Props {
  label: string;
  value: string;
  sub?: string;
  icon: ReactNode;
  accent?: 'gold' | 'forest' | 'danger' | 'warning';
  trend?: { value: string; positive: boolean };
}

const accents = {
  gold:    { bg: 'rgba(201,168,76,0.12)',  color: 'var(--gold-dark)'  },
  forest:  { bg: 'rgba(26,60,46,0.10)',    color: 'var(--forest)'     },
  danger:  { bg: 'rgba(192,57,43,0.10)',   color: '#c0392b'           },
  warning: { bg: 'rgba(212,160,23,0.12)',  color: '#9a6e00'           },
};

export default function StatCard({ label, value, sub, icon, accent = 'forest', trend }: Props) {
  const a = accents[accent];
  return (
    <div className="glass-card rounded-2xl p-5 flex flex-col gap-3 animate-fadeIn">
      <div className="flex items-start justify-between">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>
            {label}
          </span>
          <span className="text-2xl font-bold tracking-tight" style={{ color: 'var(--forest-dark)', fontFamily: "'Inter', sans-serif" }}>
            {value}
          </span>
          {sub && <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{sub}</span>}
        </div>
        <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: a.bg, color: a.color }}>
          {icon}
        </div>
      </div>
      {trend && (
        <div className={`flex items-center gap-1.5 text-xs font-semibold px-2 py-1 rounded-lg w-fit
          ${trend.positive ? 'stat-positive' : 'stat-negative'}`}>
          <span>{trend.positive ? '▲' : '▼'}</span>
          <span>{trend.value}</span>
        </div>
      )}
    </div>
  );
}
