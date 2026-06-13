// ─── Admin Panel ──────────────────────────────────────────────────────────────

import { useState } from 'react';
import { ShieldCheck, Users, Check, X, RefreshCw, Crown, User } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import {
  useExpenses, useProfiles, useContributions, useFinancialSummary,
  useUpdateExpenseStatus, useUpdateUserRole,
} from '../../hooks/useFinancials';
import type { Profile } from '../../lib/database.types';
import { StatusBadge, RoleBadge } from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';

interface Props { user: Profile }

const fmt = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function AdminScreen({ user }: Props) {
  const [tab, setTab] = useState<'pending' | 'users' | 'overview'>('pending');

  const { data: expenses       = [], isLoading: loadE, refetch: refetchE } = useExpenses();
  const { data: profiles       = [], isLoading: loadP, refetch: refetchP } = useProfiles();
  const { data: contributions = [] }                                     = useContributions();
  const summary = useFinancialSummary();

  const updateStatus  = useUpdateExpenseStatus();
  const updateRole    = useUpdateUserRole();

  const pending  = expenses.filter(e => e.status === 'pending');
  const approved = expenses.filter(e => e.status === 'approved');
  const rejected = expenses.filter(e => e.status === 'rejected');

  const handleApprove = async (id: string) => {
    await updateStatus.mutateAsync({ id, status: 'approved', approvedBy: user.id });
    toast.success('Expense approved ✓');
  };

  const handleReject = async (id: string) => {
    await updateStatus.mutateAsync({ id, status: 'rejected', approvedBy: user.id });
    toast.error('Expense rejected ✗');
  };

  const handleRoleToggle = async (profile: Profile) => {
    if (profile.id === user.id) { toast.error("You can't change your own role."); return; }
    
    const roles = ['member', 'moderator', 'admin'];
    const currentIndex = roles.indexOf(profile.role || 'member');
    const nextRole = roles[(currentIndex + 1) % roles.length];
    
    await updateRole.mutateAsync({ userId: profile.id, role: nextRole });
    toast.success(`${profile.full_name} is now ${nextRole}`);
  };

  const tabs = [
    { id: 'pending',  label: 'Pending',  count: pending.length  },
    { id: 'users',    label: 'Users',    count: profiles.length },
    { id: 'overview', label: 'Overview', count: null            },
  ] as const;

  return (
    <div className="flex flex-col gap-5 animate-fadeIn">

      {/* Header */}
      <div className="forest-gradient rounded-2xl p-5 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'radial-gradient(circle at 80% 50%, var(--gold), transparent 60%)' }} />
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-12 h-12 gold-gradient rounded-2xl flex items-center justify-center animate-pulse-gold">
            <ShieldCheck size={22} style={{ color: 'var(--forest-dark)' }} />
          </div>
          <div>
            <h2 className="text-xl font-bold" style={{ color: 'var(--ivory)', fontFamily: "'Playfair Display', serif" }}>
              Admin Panel
            </h2>
            <p className="text-xs" style={{ color: 'rgba(255,253,248,0.6)' }}>
              Full control · {pending.length} pending approval
            </p>
          </div>
        </div>

        <div className="relative z-10 grid grid-cols-4 gap-3 mt-4">
          {[
            { label: 'Pooled',   value: fmt(summary.totalPooled),   color: 'var(--gold-light)' },
            { label: 'Spent',    value: fmt(summary.totalSpent),    color: 'rgba(255,253,248,0.8)' },
            { label: 'Pending',  value: pending.length,             color: '#f39c12' },
            { label: 'Members',  value: profiles.length,            color: 'rgba(255,253,248,0.8)' },
          ].map(({ label, value, color }) => (
            <div key={label} className="text-center p-2 rounded-xl" style={{ background: 'rgba(255,253,248,0.08)' }}>
              <p className="text-sm font-bold" style={{ color }}>{value}</p>
              <p className="text-[10px] mt-0.5" style={{ color: 'rgba(255,253,248,0.5)' }}>{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-xl" style={{ background: 'rgba(26,60,46,0.08)' }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex-1 py-2 px-3 rounded-lg text-sm font-semibold transition-all flex items-center justify-center gap-2`}
            style={{
              background: tab === t.id ? 'var(--forest)' : 'transparent',
              color:      tab === t.id ? 'var(--gold-light)' : 'var(--text-secondary)',
            }}>
            {t.label}
            {t.count !== null && (
              <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold"
                style={{ background: tab === t.id ? 'rgba(201,168,76,0.3)' : 'rgba(26,60,46,0.1)', color: tab === t.id ? 'var(--gold-light)' : 'var(--text-muted)' }}>
                {t.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ── Tab: Pending Expenses ─────────────────────────────────────────── */}
      {tab === 'pending' && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold" style={{ color: 'var(--forest-dark)' }}>
              {pending.length} expense{pending.length !== 1 ? 's' : ''} awaiting approval
            </p>
            <button onClick={() => refetchE()}
              className="p-2 rounded-xl transition-all" style={{ color: 'var(--text-muted)' }}>
              <RefreshCw size={15} />
            </button>
          </div>

          {loadE ? (
            <div className="flex flex-col gap-3">
              {[1,2,3].map(i => <div key={i} className="skeleton h-24 rounded-2xl" />)}
            </div>
          ) : pending.length === 0 ? (
            <div className="glass-card rounded-2xl p-12 text-center">
              <p className="text-4xl mb-3">✅</p>
              <p className="font-semibold" style={{ color: 'var(--forest-dark)' }}>All caught up!</p>
              <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>No pending expenses to review.</p>
            </div>
          ) : (
            pending.map(exp => (
              <div key={exp.id} className="glass-card rounded-2xl p-4 flex flex-col gap-3 animate-fadeIn">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0 mt-0.5"
                    style={{ background: `${exp.categories?.color || '#1a3c2e'}15` }}>
                    {exp.categories?.icon || '📌'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{exp.description}</p>
                      <p className="text-lg font-bold flex-shrink-0" style={{ color: 'var(--forest-dark)' }}>{fmt(exp.amount)}</p>
                    </div>
                    <div className="flex items-center gap-2 mt-1 flex-wrap text-xs" style={{ color: 'var(--text-muted)' }}>
                      <div className="flex items-center gap-1">
                        <Avatar name={exp.profiles?.full_name || 'U'} size="sm" />
                        <span>{exp.profiles?.full_name || 'Unknown'}</span>
                      </div>
                      <span>·</span>
                      <span>{exp.categories?.name || 'Other'}</span>
                      <span>·</span>
                      <span>{format(new Date(exp.created_at), 'MMM d, yyyy · h:mm a')}</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button onClick={() => handleApprove(exp.id)}
                    disabled={updateStatus.isPending}
                    className="btn-primary flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-semibold text-sm disabled:opacity-60"
                    style={{ background: 'rgba(26,122,74,0.12)', color: '#1a7a4a' }}>
                    <Check size={15} /> Approve
                  </button>
                  <button onClick={() => handleReject(exp.id)}
                    disabled={updateStatus.isPending}
                    className="btn-primary flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-semibold text-sm disabled:opacity-60"
                    style={{ background: 'rgba(192,57,43,0.1)', color: '#c0392b' }}>
                    <X size={15} /> Reject
                  </button>
                </div>
              </div>
            ))
          )}

          {/* Recent Decisions */}
          {(approved.length > 0 || rejected.length > 0) && (
            <div className="glass-card rounded-2xl overflow-hidden mt-2">
              <div className="px-4 py-3 border-b" style={{ borderColor: 'rgba(201,168,76,0.12)' }}>
                <p className="text-sm font-semibold" style={{ color: 'var(--forest-dark)' }}>Recent Decisions</p>
              </div>
              {[...approved, ...rejected]
                .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
                .slice(0, 5)
                .map(exp => (
                  <div key={exp.id} className="px-4 py-3 flex items-center gap-3 border-b last:border-0"
                    style={{ borderColor: 'rgba(201,168,76,0.08)' }}>
                    <span className="text-base">{exp.categories?.icon || '📌'}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate" style={{ color: 'var(--text-primary)' }}>{exp.description}</p>
                      <p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                        {exp.profiles?.full_name} · {fmt(exp.amount)}
                      </p>
                    </div>
                    <StatusBadge status={exp.status} />
                  </div>
                ))}
            </div>
          )}
        </div>
      )}

      {/* ── Tab: Users Management ─────────────────────────────────────────── */}
      {tab === 'users' && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold" style={{ color: 'var(--forest-dark)' }}>
              {profiles.length} registered members
            </p>
            <button onClick={() => refetchP()}
              className="p-2 rounded-xl" style={{ color: 'var(--text-muted)' }}>
              <RefreshCw size={15} />
            </button>
          </div>

          {loadP ? (
            <div className="flex flex-col gap-3">
              {[1,2,3,4].map(i => <div key={i} className="skeleton h-20 rounded-2xl" />)}
            </div>
          ) : (
            profiles.map(p => (
              <div key={p.id} className="glass-card rounded-2xl p-4 flex items-center gap-3 animate-fadeIn">
                <Avatar name={p.full_name} size="lg" url={p.avatar_url} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-semibold" style={{ color: 'var(--forest-dark)' }}>{p.full_name}</p>
                    {p.id === user.id && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded font-semibold"
                        style={{ background: 'rgba(201,168,76,0.15)', color: 'var(--gold-dark)' }}>You</span>
                    )}
                  </div>
                  <p className="text-xs truncate mt-0.5" style={{ color: 'var(--text-muted)' }}>{p.email}</p>
                  <div className="mt-1.5">
                    <RoleBadge role={p.role} />
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2 flex-shrink-0">
                  <button
                    onClick={() => handleRoleToggle(p)}
                    disabled={p.id === user.id || updateRole.isPending}
                    className={`group flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all active:scale-95 hover:shadow-lg hover:shadow-emerald-900/10 ${p.id === user.id ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer'}`}
                    style={{ 
                      background: 'rgba(26,60,46,0.1)', 
                      color: 'var(--forest)', 
                      borderColor: 'rgba(26,60,46,0.2)',
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                    }}>
                    <RefreshCw size={11} className="transition-transform duration-500 group-hover:rotate-180" /> 
                    Cycle Role
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ── Tab: Overview ─────────────────────────────────────────────────── */}
      {tab === 'overview' && (
        <div className="flex flex-col gap-4">
          <div className="glass-card rounded-2xl p-5">
            <h3 className="text-sm font-semibold mb-4" style={{ color: 'var(--forest-dark)' }}>Financial Overview</h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Total Pooled',    value: fmt(summary.totalPooled),   note: `${summary.contributionCount} contributions` },
                { label: 'Approved Spend',  value: fmt(summary.totalSpent),    note: `${summary.expenseCount} expenses`  },
                { label: 'Remaining',       value: fmt(summary.remaining),     note: summary.remaining >= 0 ? 'Surplus' : 'Deficit' },
                { label: 'Pending Review',  value: fmt(summary.pendingAmount), note: `${pending.length} items`          },
              ].map(({ label, value, note }) => (
                <div key={label} className="p-3 rounded-xl" style={{ background: 'rgba(26,60,46,0.05)' }}>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</p>
                  <p className="text-lg font-bold mt-0.5" style={{ color: 'var(--forest-dark)' }}>{value}</p>
                  <p className="text-[10px] mt-0.5" style={{ color: 'var(--gold-dark)' }}>{note}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b" style={{ borderColor: 'rgba(201,168,76,0.12)' }}>
              <h3 className="text-sm font-semibold" style={{ color: 'var(--forest-dark)' }}>Contributions Log</h3>
            </div>
            <div>
              {contributions.slice(0, 8).map(c => (
                <div key={c.id} className="px-4 py-3 flex items-center gap-3 border-b last:border-0"
                  style={{ borderColor: 'rgba(201,168,76,0.08)' }}>
                  <Avatar name={c.profiles?.full_name || 'U'} size="sm" url={c.profiles?.avatar_url} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                      {c.profiles?.full_name || 'Unknown'}
                    </p>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      {c.note || 'No note'} · {format(new Date(c.created_at), 'MMM d, yyyy')}
                    </p>
                  </div>
                  <span className="font-bold text-sm" style={{ color: 'var(--forest)' }}>+{fmt(c.amount)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}