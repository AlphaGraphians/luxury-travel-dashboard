// ─── Badge Component ──────────────────────────────────────────────────────────

import type { ExpenseStatus, UserRole } from '../../lib/database.types';

export function StatusBadge({ status }: { status: ExpenseStatus }) {
  const map: Record<ExpenseStatus, { cls: string; label: string; dot: string }> = {
    pending:  { cls: 'badge badge-pending',  label: 'Pending',  dot: '#d4a017' },
    approved: { cls: 'badge badge-approved', label: 'Approved', dot: '#1a7a4a' },
    rejected: { cls: 'badge badge-rejected', label: 'Rejected', dot: '#c0392b' },
  };
  const { cls, label, dot } = map[status];
  return (
    <span className={cls}>
      <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ background: dot }} />
      {label}
    </span>
  );
}

export function RoleBadge({ role }: { role: UserRole }) {
  return (
    <span className={`badge ${role === 'admin' ? 'badge-admin' : 'badge-member'}`}>
      {role === 'admin' ? '👑' : '👤'} {role}
    </span>
  );
}
