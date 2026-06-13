// ─── Demo Mode Banner ─────────────────────────────────────────────────────────

import { Info } from 'lucide-react';
import { isDemoMode } from '../../lib/queryFunctions';

export default function DemoBanner() {
  if (!isDemoMode) return null;

  return (
    <div className="mx-4 mt-2 px-4 py-2.5 rounded-xl flex items-start gap-2.5 animate-fadeIn"
      style={{ background: 'rgba(201,168,76,0.12)', border: '1px solid rgba(201,168,76,0.25)' }}>
      <Info size={14} className="flex-shrink-0 mt-0.5" style={{ color: 'var(--gold-dark)' }} />
      <p className="text-xs leading-relaxed" style={{ color: 'var(--gold-dark)' }}>
        <strong>Demo Mode:</strong> You're viewing sample data. Connect Supabase by adding{' '}
        <code className="px-1 py-0.5 rounded text-[10px]" style={{ background: 'rgba(201,168,76,0.2)' }}>
          VITE_SUPABASE_URL
        </code>{' '}
        and{' '}
        <code className="px-1 py-0.5 rounded text-[10px]" style={{ background: 'rgba(201,168,76,0.2)' }}>
          VITE_SUPABASE_ANON_KEY
        </code>{' '}
        to your <code className="px-1 py-0.5 rounded text-[10px]" style={{ background: 'rgba(201,168,76,0.2)' }}>.env</code> file.
      </p>
    </div>
  );
}
