// ─── Top Bar ──────────────────────────────────────────────────────────────────

import { Bell, LogOut, Wifi, WifiOff } from 'lucide-react';
import type { Profile } from '../../lib/database.types';
import Avatar from '../ui/Avatar';
import { isDemoMode } from '../../lib/queryFunctions';

interface Props {
  user: Profile;
  onSignOut: () => void;
  pendingCount?: number;
}

export default function TopBar({ user, onSignOut, pendingCount = 0 }: Props) {
  const isOnline = navigator.onLine;

  return (
    <header className="sticky top-0 z-30 glass-dark px-4 py-3"
      style={{ borderBottom: '1px solid rgba(201,168,76,0.2)' }}>
      <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl gold-gradient flex items-center justify-center text-sm">
            ✈️
          </div>
          <div>
            <h1 className="font-bold text-base leading-none"
              style={{ color: 'var(--ivory)', fontFamily: "'Playfair Display', serif" }}>
              TravelVault
            </h1>
            <p className="text-[10px] leading-none mt-0.5" style={{ color: 'rgba(255,253,248,0.5)' }}>
              {isDemoMode ? '● Demo Mode' : (isOnline ? '● Live' : '○ Offline')}
            </p>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          {/* Connectivity */}
          <div className="hidden sm:flex items-center gap-1 px-2 py-1 rounded-lg text-xs"
            style={{ background: 'rgba(255,253,248,0.08)', color: isOnline ? 'var(--gold-light)' : '#e74c3c' }}>
            {isOnline ? <Wifi size={12} /> : <WifiOff size={12} />}
            <span className="hidden md:inline">{isOnline ? 'Online' : 'Offline'}</span>
          </div>

          {/* Notifications */}
          {pendingCount > 0 && (
            <button className="relative p-2 rounded-xl transition-colors"
              style={{ color: 'rgba(255,253,248,0.7)', background: 'rgba(255,253,248,0.08)' }}>
              <Bell size={18} />
              <span className="absolute top-1 right-1 w-4 h-4 rounded-full gold-gradient text-[9px] font-bold flex items-center justify-center"
                style={{ color: 'var(--forest-dark)' }}>
                {pendingCount > 9 ? '9+' : pendingCount}
              </span>
            </button>
          )}

          {/* User */}
          <div className="flex items-center gap-2 px-2 py-1.5 rounded-xl"
            style={{ background: 'rgba(255,253,248,0.08)' }}>
            <Avatar name={user.full_name} size="sm" url={user.avatar_url} />
            <div className="hidden sm:block">
              <p className="text-xs font-semibold leading-none" style={{ color: 'var(--ivory)' }}>
                {user.full_name.split(' ')[0]}
              </p>
              <p className="text-[10px] leading-none mt-0.5" style={{ color: 'var(--gold)' }}>
                {user.role}
              </p>
            </div>
          </div>

          {/* Sign Out */}
          <button onClick={onSignOut}
            className="p-2 rounded-xl transition-all hover:opacity-80"
            style={{ color: 'rgba(255,253,248,0.6)', background: 'rgba(255,253,248,0.08)' }}
            aria-label="Sign out">
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </header>
  );
}
