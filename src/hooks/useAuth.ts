// ─── Auth Hook ────────────────────────────────────────────────────────────────

import { useState, useEffect, useCallback } from 'react';
import type { Profile } from '../lib/database.types';
import { getCurrentUser, signIn as apiSignIn, signOut as apiSignOut, isDemoMode } from '../lib/queryFunctions';
import { MOCK_USERS } from '../lib/mockData';
import { supabase } from '../lib/supabase';

export interface AuthState {
  user: Profile | null;
  loading: boolean;
  isAdmin: boolean;
  isDemoMode: boolean;
}

export function useAuth() {
  const [user, setUser]       = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    try {
      const profile = await getCurrentUser();
      setUser(profile);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();

    if (!isDemoMode) {
      const { data: { subscription } } = supabase.auth.onAuthStateChange(
        async (event) => {
          if (event === 'SIGNED_IN')  loadUser();
          if (event === 'SIGNED_OUT') { setUser(null); setLoading(false); }
        }
      );
      return () => subscription.unsubscribe();
    }
  }, [loadUser]);

  const signIn = useCallback(async (email: string, password: string) => {
    setLoading(true);
    try {
      if (isDemoMode) {
        const demoUser = MOCK_USERS.find(u => u.email === email);
        if (!demoUser) throw new Error('Demo user not found. Try: admin@travelvault.app');
        setUser(demoUser);
        return;
      }
      await apiSignIn(email, password);
      await loadUser();
    } finally {
      setLoading(false);
    }
  }, [loadUser]);

  const signOut = useCallback(async () => {
    await apiSignOut();
    setUser(null);
  }, []);

  const switchDemoUser = useCallback((userId: string) => {
    const u = MOCK_USERS.find(u => u.id === userId);
    if (u) setUser(u);
  }, []);

  return {
    user,
    loading,
    isAdmin: user?.role === 'admin',
    isDemoMode,
    signIn,
    signOut,
    switchDemoUser,
    refetch: loadUser,
  };
}
