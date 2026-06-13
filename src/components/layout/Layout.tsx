// ─── App Layout Wrapper ───────────────────────────────────────────────────────

import type { ReactNode } from 'react';
import TopBar from './TopBar';
import BottomNav from './BottomNav';
import type { Profile } from '../../lib/database.types';

interface Props {
  user: Profile;
  onSignOut: () => void;
  currentPage: string;
  onNavigate: (page: string) => void;
  children: ReactNode;
  pendingCount?: number;
}

export default function Layout({ user, onSignOut, currentPage, onNavigate, children, pendingCount }: Props) {
  return (
    <div className="min-h-dvh flex flex-col" style={{ background: 'var(--ivory)' }}>
      <TopBar user={user} onSignOut={onSignOut} pendingCount={pendingCount} />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-5 pb-28">
        {children}
      </main>
      <BottomNav current={currentPage} onNavigate={onNavigate} isAdmin={user.role === 'admin'} />
    </div>
  );
}
