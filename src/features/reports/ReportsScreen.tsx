// ─── Reports Screen ───────────────────────────────────────────────────────────

import { useState } from 'react';
import { Download, TrendingUp, TrendingDown, BarChart2, Package } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, Legend,
} from 'recharts';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import {
  useMemberReports, useCategoryBreakdown, useFinancialSummary,
  useContributions, useExpenses, useProfiles,
} from '../../hooks/useFinancials';
import type { Profile } from '../../lib/database.types';
import Avatar from '../../components/ui/Avatar';
import { RoleBadge } from '../../components/ui/Badge';
import { downloadReportZip } from '../../lib/downloadZip';

interface Props { user: Profile }

const fmt = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const tooltipFmt = (v: any) => [fmt(Number(v)), ''];

export default function ReportsScreen({ user: _user }: Props) {
  const [downloadingCsv, setDownloadingCsv] = useState(false);
  const [downloadingZip, setDownloadingZip] = useState(false);

  const reports      = useMemberReports();
  const catBreakdown = useCategoryBreakdown();
  const summary      = useFinancialSummary();
  const { data: contributions = [] } = useContributions();
  const { data: expenses      = [] } = useExpenses();
  const { data: profiles      = [] } = useProfiles();

  // Bar chart data
  const memberChartData = reports.map(r => ({
    name:        r.profile.full_name.split(' ')[0],
    contributed: r.totalContributed,
    spent:       r.totalSpent,
  }));

  // ─── CSV Download (single file) ────────────────────────────────────────────
  const downloadCSV = async () => {
    setDownloadingCsv(true);
    try {
      const rows: string[][] = [];

      rows.push(['=== TRAVELVAULT FINANCIAL REPORT ===']);
      rows.push([`Generated: ${format(new Date(), 'PPP p')}`]);
      rows.push([]);
      rows.push(['FINANCIAL SUMMARY']);
      rows.push(['Metric', 'Value']);
      rows.push(['Total Pooled Funds',       `$${summary.totalPooled.toFixed(2)}`]);
      rows.push(['Total Spent (Approved)',   `$${summary.totalSpent.toFixed(2)}`]);
      rows.push(['Remaining Budget',         `$${summary.remaining.toFixed(2)}`]);
      rows.push(['Pending Approval',         `$${summary.pendingAmount.toFixed(2)}`]);
      rows.push([]);

      rows.push(['MEMBER NET BALANCE REPORT']);
      rows.push(['Member', 'Email', 'Role', 'Total Contributed', 'Total Spent', 'Net Balance', 'Contributions #', 'Expenses #']);
      reports.forEach(r => {
        rows.push([r.profile.full_name, r.profile.email, r.profile.role,
          r.totalContributed.toFixed(2), r.totalSpent.toFixed(2), r.netBalance.toFixed(2),
          r.contributionCount.toString(), r.expenseCount.toString()]);
      });
      rows.push([]);

      rows.push(['CONTRIBUTIONS LOG']);
      rows.push(['Date', 'Member', 'Amount', 'Note']);
      contributions.forEach(c => {
        rows.push([
          format(new Date(c.created_at), 'yyyy-MM-dd HH:mm'),
          c.profiles?.full_name || c.user_id,
          c.amount.toFixed(2),
          c.note || '',
        ]);
      });
      rows.push([]);

      rows.push(['EXPENSES LOG']);
      rows.push(['Date', 'Member', 'Category', 'Description', 'Amount', 'Status', 'Updated']);
      expenses.forEach(e => {
        rows.push([
          format(new Date(e.created_at), 'yyyy-MM-dd HH:mm'),
          e.profiles?.full_name || e.user_id,
          e.categories?.name    || '',
          e.description,
          e.amount.toFixed(2),
          e.status,
          format(new Date(e.updated_at), 'yyyy-MM-dd HH:mm'),
        ]);
      });
      rows.push([]);

      rows.push(['CATEGORY BREAKDOWN (Approved Only)']);
      rows.push(['Category', 'Total Amount']);
      catBreakdown.forEach(c => rows.push([c.name, c.value.toFixed(2)]));

      const csv  = rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url  = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href     = url;
      link.download = `travelvault-report-${format(new Date(), 'yyyy-MM-dd')}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast.success('CSV report downloaded!');
    } catch {
      toast.error('Failed to generate CSV');
    } finally {
      setDownloadingCsv(false);
    }
  };

  // ─── ZIP Download (multiple files) ─────────────────────────────────────────
  const downloadZip = async () => {
    setDownloadingZip(true);
    try {
      await downloadReportZip({
        profiles,
        contributions,
        expenses,
        reports,
        totalPooled: summary.totalPooled,
        totalSpent:  summary.totalSpent,
        remaining:   summary.remaining,
      });
      toast.success('ZIP archive downloaded!');
    } catch {
      toast.error('Failed to generate ZIP');
    } finally {
      setDownloadingZip(false);
    }
  };

  return (
    <div className="flex flex-col gap-5 animate-fadeIn">

      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold" style={{ color: 'var(--forest-dark)', fontFamily: "'Playfair Display', serif" }}>
            Reports
          </h2>
          <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
            Financial summary & member analytics
          </p>
        </div>
        <div className="flex gap-2 flex-shrink-0">
          <button onClick={downloadCSV} disabled={downloadingCsv}
            className="btn-primary btn-ghost flex items-center gap-1.5 text-sm disabled:opacity-60">
            <Download size={14} />
            <span className="hidden sm:inline">{downloadingCsv ? '…' : 'CSV'}</span>
          </button>
          <button onClick={downloadZip} disabled={downloadingZip}
            className="btn-primary btn-gold fab-shadow flex items-center gap-2 disabled:opacity-60">
            <Package size={14} />
            {downloadingZip ? 'Packing…' : 'Export ZIP'}
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Pooled', value: summary.totalPooled,  color: 'var(--forest)',   bg: 'rgba(26,60,46,0.08)'    },
          { label: 'Spent',  value: summary.totalSpent,   color: 'var(--gold-dark)', bg: 'rgba(201,168,76,0.1)'  },
          { label: 'Left',   value: summary.remaining,    color: summary.remaining >= 0 ? '#1a7a4a' : '#c0392b',
            bg: summary.remaining >= 0 ? 'rgba(26,122,74,0.08)' : 'rgba(192,57,43,0.08)' },
        ].map(({ label, value, color, bg }) => (
          <div key={label} className="glass-card rounded-2xl p-4 text-center">
            <p className="text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: 'var(--text-muted)' }}>{label}</p>
            <p className="text-lg font-bold" style={{ color }}>{fmt(value)}</p>
            <div className="w-8 h-1 rounded-full mx-auto mt-2" style={{ background: bg }} />
          </div>
        ))}
      </div>

      {/* Member Contribution vs Spending Chart */}
      <div className="glass-card rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <BarChart2 size={16} style={{ color: 'var(--forest)' }} />
          <h3 className="text-sm font-semibold" style={{ color: 'var(--forest-dark)' }}>
            Contribution vs Spending by Member
          </h3>
        </div>
        {memberChartData.length === 0 ? (
          <div className="h-36 flex items-center justify-center text-sm" style={{ color: 'var(--text-muted)' }}>No data</div>
        ) : (
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={memberChartData} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(201,168,76,0.1)" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} tickFormatter={v => `$${v}`} />
              <Tooltip formatter={tooltipFmt}
                contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid rgba(201,168,76,0.2)', background: 'var(--ivory-card)' }} />
              <Legend iconType="circle" iconSize={8}
                formatter={v => <span style={{ fontSize: 10, color: 'var(--text-secondary)' }}>{v}</span>} />
              <Bar dataKey="contributed" name="Contributed" fill="var(--forest)" radius={[4,4,0,0]} />
              <Bar dataKey="spent"       name="Spent"       fill="var(--gold)"   radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Category Breakdown */}
      {catBreakdown.length > 0 && (
        <div className="glass-card rounded-2xl p-5">
          <h3 className="text-sm font-semibold mb-4" style={{ color: 'var(--forest-dark)' }}>Spending by Category</h3>
          <div className="flex flex-col gap-3">
            {catBreakdown.map((cat, i) => {
              const pct = summary.totalSpent > 0 ? (cat.value / summary.totalSpent) * 100 : 0;
              return (
                <div key={i}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-base">{cat.icon}</span>
                      <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{cat.name}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{pct.toFixed(1)}%</span>
                      <span className="text-sm font-bold" style={{ color: 'var(--forest-dark)' }}>{fmt(cat.value)}</span>
                    </div>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${pct}%`, background: cat.color }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Member Net Balance Table */}
      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b" style={{ borderColor: 'rgba(201,168,76,0.12)' }}>
          <h3 className="text-sm font-semibold" style={{ color: 'var(--forest-dark)' }}>Member Net Balance</h3>
          <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>Contribution minus approved expenses</p>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Contributed</th>
                <th>Spent</th>
                <th>Net Balance</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {reports.map(r => (
                <tr key={r.profile.id}>
                  <td>
                    <div className="flex items-center gap-2">
                      <Avatar name={r.profile.full_name} size="sm" url={r.profile.avatar_url} />
                      <div>
                        <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{r.profile.full_name}</p>
                        <RoleBadge role={r.profile.role} />
                      </div>
                    </div>
                  </td>
                  <td className="font-semibold" style={{ color: 'var(--forest)'    }}>{fmt(r.totalContributed)}</td>
                  <td className="font-semibold" style={{ color: 'var(--gold-dark)' }}>{fmt(r.totalSpent)}</td>
                  <td>
                    <span className={`font-bold flex items-center gap-1 text-sm ${r.netBalance >= 0 ? 'text-green-700' : 'text-red-600'}`}>
                      {r.netBalance >= 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
                      {r.netBalance >= 0 ? '+' : ''}{fmt(r.netBalance)}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${r.netBalance >= 0 ? 'badge-approved' : 'badge-rejected'}`}>
                      {r.netBalance >= 0 ? 'Surplus' : 'Deficit'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Export Info Card */}
      <div className="glass-card rounded-2xl p-4 flex items-start gap-3"
        style={{ border: '1px solid rgba(201,168,76,0.2)' }}>
        <div className="w-10 h-10 rounded-xl gold-gradient flex items-center justify-center flex-shrink-0">
          <Package size={18} style={{ color: 'var(--forest-dark)' }} />
        </div>
        <div>
          <p className="text-sm font-semibold" style={{ color: 'var(--forest-dark)' }}>Export Options</p>
          <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
            <strong>CSV</strong> — Single combined file with all sections. Best for quick review.<br />
            <strong>ZIP</strong> — Separate CSV files per section (summary, members, contributions, expenses). Best for archiving.
          </p>
        </div>
      </div>
    </div>
  );
}
