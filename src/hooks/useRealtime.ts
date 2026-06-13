// ─── Realtime Supabase Subscriptions ─────────────────────────────────────────

import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { isDemoMode } from '../lib/queryFunctions';

export function useRealtimeSync() {
  const qc = useQueryClient();

  useEffect(() => {
    if (isDemoMode) return;

    const channel = supabase
      .channel('travelvault-global')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'expenses' }, () => {
        qc.invalidateQueries({ queryKey: ['expenses'] });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'contributions' }, () => {
        qc.invalidateQueries({ queryKey: ['contributions'] });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, () => {
        qc.invalidateQueries({ queryKey: ['profiles'] });
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [qc]);
}
