// ─── Members Screen ───────────────────────────────────────────────────────────

import { format } from 'date-fns';
import { useProfiles, useMemberReports } from '../../hooks/useFinancials';
import type { Profile } from '../../lib/database.types';
import Avatar from '../../components/ui/Avatar';
import { RoleBadge } from '../../components/ui/Badge';

interface Props { user: Profile }

const fmt = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function MembersScreen({ user: _user }: Props) {
  const { data: profiles = [], isLoading } = useProfiles();
  const reports = useMemberReports();

  return (
    <div className="flex flex-col gap-5 animate-fadeIn">

      {/* Header */}
      <div>
        <h2 className="text-xl font-bold" style={{ color: 'var(--forest-dark)', fontFamily: "'Playfair Display', serif" }}>
          Members
        </h2>
        <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
          {profiles.length} travellers in this group
        </p>
      </div>

      {/* Member Cards */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[1,2,3,4].map(i => <div key={i} className="skeleton h-40 rounded-2xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {reports.map(({ profile, totalContributed, totalSpent, netBalance, expenseCount, contributionCount }) => (
            <div key={profile.id} className="glass-card rounded-2xl p-5 flex flex-col gap-4 animate-fadeIn">

              {/* Profile Header */}
              <div className="flex items-center gap-3">
                <Avatar name={profile.full_name} size="lg" url={profile.avatar_url} />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate" style={{ color: 'var(--forest-dark)' }}>
                    {profile.full_name}
                  </p>
                  <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>{profile.email}</p>
                  <div className="mt-1">
                    <RoleBadge role={profile.role} />
                  </div>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-3 gap-2">
                <div className="text-center p-2 rounded-xl" style={{ background: 'rgba(26,60,46,0.06)' }}>
                  <p className="text-xs font-semibold" style={{ color: 'var(--forest)' }}>{fmt(totalContributed)}</p>
                  <p className="text-[10px] mt-0.5" style={{ color: 'var(--text-muted)' }}>Contributed</p>
                </div>
                <div className="text-center p-2 rounded-xl" style={{ background: 'rgba(201,168,76,0.08)' }}>
                  <p className="text-xs font-semibold" style={{ color: 'var(--gold-dark)' }}>{fmt(totalSpent)}</p>
                  <p className="text-[10px] mt-0.5" style={{ color: 'var(--text-muted)' }}>Spent</p>
                </div>
                <div className="text-center p-2 rounded-xl"
                  style={{ background: netBalance >= 0 ? 'rgba(26,122,74,0.08)' : 'rgba(192,57,43,0.08)' }}>
                  <p className="text-xs font-semibold" style={{ color: netBalance >= 0 ? '#1a7a4a' : '#c0392b' }}>
                    {netBalance >= 0 ? '+' : ''}{fmt(netBalance)}
                  </p>
                  <p className="text-[10px] mt-0.5" style={{ color: 'var(--text-muted)' }}>Net Balance</p>
                </div>
              </div>

              {/* Activity */}
              <div className="flex items-center justify-between text-xs" style={{ color: 'var(--text-muted)' }}>
                <span>💳 {contributionCount} contributions</span>
                <span>🧾 {expenseCount} expenses</span>
                <span>📅 {format(new Date(profile.created_at), 'MMM yyyy')}</span>
              </div>

              {/* Net Balance Bar */}
              <div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{
                    width: `${Math.min((totalContributed > 0 ? (totalSpent / totalContributed) * 100 : 0), 100)}%`,
                    background: netBalance >= 0
                      ? 'linear-gradient(90deg, var(--forest-light), var(--forest))'
                      : 'linear-gradient(90deg, #e74c3c, #c0392b)',
                  }} />
                </div>
                <p className="text-[10px] mt-1" style={{ color: 'var(--text-muted)' }}>
                  {totalContributed > 0 ? `${Math.min((totalSpent / totalContributed) * 100, 100).toFixed(0)}% of contribution spent` : 'No contributions yet'}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
