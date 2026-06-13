// ─── Dashboard Screen ─────────────────────────────────────────────────────────

import { useState } from 'react';
import { Plus, TrendingUp, Wallet, PiggyBank, Clock } from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import {
  useExpenses, useFinancialSummary, useCategoryBreakdown,
  useMonthlySpending, useAddContribution, useAddExpense,
} from '../../hooks/useFinancials';
import type { Profile } from '../../lib/database.types';
import StatCard from '../../components/ui/StatCard';
import { StatusBadge } from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import AddExpenseForm from '../expenses/AddExpenseForm';
import AddContributionForm from '../contributions/AddContributionForm';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

interface Props { user: Profile }

const fmt = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const tooltipFormatter = (value: any) => [fmt(Number(value)), 'Amount'];

export default function DashboardScreen({ user }: Props) {
  const [expenseModal,      setExpenseModal]      = useState(false);
  const [contributionModal, setContributionModal] = useState(false);

  const { data: expenses = [], isLoading: loadE } = useExpenses();
  const summary      = useFinancialSummary();
  const catBreakdown = useCategoryBreakdown();
  const monthlyData  = useMonthlySpending();

  const addExpense      = useAddExpense();
  const addContribution = useAddContribution();

  const recentExpenses = expenses.slice(0, 5);
  const spentPct = summary.totalPooled > 0 ? (summary.totalSpent / summary.totalPooled) * 100 : 0;

  const handleAddExpense = async (data: { category_id: string; amount: number; description: string }) => {
    await addExpense.mutateAsync({ ...data, user_id: user.id });
    toast.success('Expense submitted for approval!');
    setExpenseModal(false);
  };

  const handleAddContribution = async (data: { amount: number; note?: string }) => {
    await addContribution.mutateAsync({ ...data, user_id: user.id });
    toast.success('Contribution added successfully!');
    setContributionModal(false);
  };

  return (
    <div className="flex flex-col gap-5 animate-fadeIn">

      {/* Welcome Banner */}
        <div className="forest-gradient rounded-2xl p-5 relative overflow-hidden">
          <div className="absolute inset-0 opacity-10"
            style={{ backgroundImage: 'radial-gradient(ellipse at 80% 20%, var(--gold), transparent 60%)' }} />
          <div className="relative z-10 flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest mb-1"
                style={{ color: 'rgba(255,253,248,0.5)' }}>Welcome back</p>
              <h2 className="text-xl font-bold" style={{ color: 'var(--ivory)', fontFamily: "'Playfair Display', serif" }}>
                {user.full_name}
              </h2>
              <p className="text-sm mt-1" style={{ color: 'rgba(255,253,248,0.65)' }}>
                {format(new Date(), 'EEEE, MMMM d yyyy')}
              </p>
            </div>
            
            {/* ROLE-BASED BUTTONS: Visible only to Admin and Moderator */}
            {(user.role === 'admin' || user.role === 'moderator') && (
              <div className="flex flex-col gap-2">
                <button onClick={() => setExpenseModal(true)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold btn-gold fab-shadow">
                  <Plus size={14} /> Expense
                </button>
                <button onClick={() => setContributionModal(true)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold"
                  style={{ background: 'rgba(255,253,248,0.12)', color: 'var(--ivory)', border: '1px solid rgba(255,253,248,0.2)' }}>
                  <Plus size={14} /> Contribute
                </button>
              </div>
            )}
          </div>
          
          {/* ... Budget Progress section remains exactly the same below ... */}
        <div className="relative z-10 mt-4">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span style={{ color: 'rgba(255,253,248,0.6)' }}>Budget Used</span>
            <span className="font-semibold" style={{ color: 'var(--gold-light)' }}>
              {Math.min(spentPct, 100).toFixed(1)}%
            </span>
          </div>
          <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,253,248,0.15)' }}>
            <div className="h-full rounded-full gold-gradient transition-all duration-1000"
              style={{ width: `${Math.min(spentPct, 100)}%` }} />
          </div>
          <div className="flex items-center justify-between mt-1.5 text-xs" style={{ color: 'rgba(255,253,248,0.5)' }}>
            <span>{fmt(summary.totalSpent)} spent</span>
            <span>{fmt(summary.remaining)} remaining</span>
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard label="Total Pooled"  value={fmt(summary.totalPooled)}  sub={`${summary.contributionCount} contributions`} icon={<PiggyBank size={20} />} accent="forest"  />
        <StatCard label="Total Spent"   value={fmt(summary.totalSpent)}   sub={`${summary.expenseCount} approved`}           icon={<Wallet size={20} />}    accent="gold"    />
        <StatCard label="Remaining"     value={fmt(summary.remaining)}    sub="Available budget"                             icon={<TrendingUp size={20} />} accent={summary.remaining < 0 ? 'danger' : 'forest'} />
        <StatCard label="Pending"       value={fmt(summary.pendingAmount)} sub="Awaiting approval"                           icon={<Clock size={20} />}     accent="warning" />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

        {/* Monthly Spending */}
        <div className="glass-card rounded-2xl p-5">
          <h3 className="text-sm font-semibold mb-4" style={{ color: 'var(--forest-dark)' }}>Monthly Spending</h3>
          {monthlyData.length === 0 ? (
            <div className="h-36 flex items-center justify-center text-sm" style={{ color: 'var(--text-muted)' }}>No data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={150}>
              <AreaChart data={monthlyData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="var(--forest)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="var(--forest)" stopOpacity={0}   />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} tickFormatter={v => `$${v}`} />
                <Tooltip formatter={tooltipFormatter}
                  contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid rgba(201,168,76,0.2)', background: 'var(--ivory-card)' }} />
                <Area type="monotone" dataKey="amount" stroke="var(--forest)" strokeWidth={2} fill="url(#areaGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Category Breakdown */}
        <div className="glass-card rounded-2xl p-5">
          <h3 className="text-sm font-semibold mb-4" style={{ color: 'var(--forest-dark)' }}>By Category</h3>
          {catBreakdown.length === 0 ? (
            <div className="h-36 flex items-center justify-center text-sm" style={{ color: 'var(--text-muted)' }}>No data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={150}>
              <PieChart>
                <Pie data={catBreakdown} cx="50%" cy="50%" innerRadius={35} outerRadius={60} paddingAngle={3} dataKey="value">
                  {catBreakdown.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip formatter={tooltipFormatter}
                  contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid rgba(201,168,76,0.2)', background: 'var(--ivory-card)' }} />
                <Legend iconType="circle" iconSize={8}
                  formatter={(v) => <span style={{ fontSize: 10, color: 'var(--text-secondary)' }}>{v}</span>} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Recent Expenses */}
      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="px-5 py-4 flex items-center justify-between border-b"
          style={{ borderColor: 'rgba(201,168,76,0.12)' }}>
          <h3 className="text-sm font-semibold" style={{ color: 'var(--forest-dark)' }}>Recent Expenses</h3>
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{expenses.length} total</span>
        </div>

        {loadE ? (
          <div className="p-5 flex flex-col gap-3">
            {[1,2,3].map(i => <div key={i} className="skeleton h-10 w-full rounded-xl" />)}
          </div>
        ) : recentExpenses.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-4xl mb-2">🧾</p>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>No expenses yet. Add your first one!</p>
          </div>
        ) : (
          <div>
            {recentExpenses.map(exp => (
              <div key={exp.id}
                className="px-5 py-3.5 flex items-center gap-3 border-b last:border-0 transition-colors"
                style={{ borderColor: 'rgba(201,168,76,0.08)' }}>
                <div className="w-9 h-9 rounded-xl flex items-center justify-center text-base flex-shrink-0"
                  style={{ background: `${exp.categories?.color || '#1a3c2e'}18` }}>
                  {exp.categories?.icon || '📌'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                    {exp.description}
                  </p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    {exp.profiles?.full_name || 'Unknown'} · {format(new Date(exp.created_at), 'MMM d')}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1 flex-shrink-0">
                  <span className="text-sm font-bold" style={{ color: 'var(--forest-dark)' }}>{fmt(exp.amount)}</span>
                  <StatusBadge status={exp.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modals */}
      <Modal open={expenseModal} onClose={() => setExpenseModal(false)} title="Log New Expense">
        <AddExpenseForm onSubmit={handleAddExpense} onCancel={() => setExpenseModal(false)} loading={addExpense.isPending} />
      </Modal>
      <Modal open={contributionModal} onClose={() => setContributionModal(false)} title="Add Contribution">
        <AddContributionForm onSubmit={handleAddContribution} onCancel={() => setContributionModal(false)} loading={addContribution.isPending} />
      </Modal>
    </div>
  );
}
