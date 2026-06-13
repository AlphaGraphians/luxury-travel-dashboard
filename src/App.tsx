// ─── TravelVault · Main App ───────────────────────────────────────────────────

import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';

import { useAuth } from './hooks/useAuth';
import { useRealtimeSync } from './hooks/useRealtime';

import { PageLoader } from './components/ui/LoadingSpinner';
import Layout from './components/layout/Layout';
import DemoBanner from './components/ui/DemoBanner';

import LoginScreen      from './features/auth/LoginScreen';
import DashboardScreen  from './features/dashboard/DashboardScreen';
import ExpensesScreen   from './features/expenses/ExpensesScreen';
import MembersScreen    from './features/members/MembersScreen';
import ReportsScreen    from './features/reports/ReportsScreen';
import AdminScreen      from './features/admin/AdminScreen';
import { useExpenses } from './hooks/useFinancials';

// ─── Query Client Config ──────────────────────────────────────────────────────

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 30,
      gcTime:    1000 * 60 * 10,
      retry: (failureCount, error) => {
        // Don't retry on auth errors
        if ((error as { status?: number })?.status === 401) return false;
        return failureCount < 2;
      },
      refetchOnWindowFocus: true,
      refetchOnReconnect:   true,
    },
    mutations: {
      retry: 1,
    },
  },
});

// ─── Inner App (needs QueryClient context) ────────────────────────────────────

function AppInner() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const { user, loading, isAdmin, signIn, signOut, switchDemoUser } = useAuth();
  const { data: expenses = [] } = useExpenses();

  // Setup Supabase realtime sync
  useRealtimeSync();

  const pendingCount = expenses.filter(e => e.status === 'pending').length;

  // ─── Guard: Loading ──────────────────────────────────────────────────────
  if (loading) return <PageLoader />;

  // ─── Guard: Not Authenticated ────────────────────────────────────────────
  if (!user) {
    return (
      <>
        <LoginScreen
          onSignIn={signIn}
          onDemoSelect={(uid) => { switchDemoUser(uid); }}
        />
        <Toaster position="top-center" toastOptions={{ duration: 3000 }} />
      </>
    );
  }

  // ─── Guard: Admin-only pages ─────────────────────────────────────────────
  const safePage = (currentPage === 'admin' && !isAdmin) ? 'dashboard' : currentPage;

  // ─── Navigation Handler ───────────────────────────────────────────────────
  const handleNavigate = (page: string) => {
    if (page === 'admin' && !isAdmin) return; // RBAC guard
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ─── Page Renderer ────────────────────────────────────────────────────────
  const renderPage = () => {
    switch (safePage) {
      case 'dashboard': return <DashboardScreen user={user} />;
      case 'expenses':  return <ExpensesScreen  user={user} />;
      case 'members':   return <MembersScreen   user={user} />;
      case 'reports':   return <ReportsScreen   user={user} />;
      case 'admin':     return isAdmin ? <AdminScreen user={user} /> : <DashboardScreen user={user} />;
      default:          return <DashboardScreen user={user} />;
    }
  };

  return (
    <>
      <Layout
        user={user}
        onSignOut={signOut}
        currentPage={safePage}
        onNavigate={handleNavigate}
        pendingCount={isAdmin ? pendingCount : 0}
      >
        <DemoBanner />
        <div className="mt-3">{renderPage()}</div>
      </Layout>

      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3500,
          style: {
            background: 'var(--ivory-card)',
            color: 'var(--text-primary)',
            border: '1px solid rgba(201,168,76,0.2)',
            boxShadow: '0 4px 20px rgba(26,60,46,0.12)',
            borderRadius: '12px',
            fontSize: '13px',
            fontWeight: '500',
          },
          success: {
            iconTheme: { primary: '#1a7a4a', secondary: 'white' },
          },
          error: {
            iconTheme: { primary: '#c0392b', secondary: 'white' },
          },
        }}
      />
    </>
  );
}

// ─── Root App (provides QueryClient) ─────────────────────────────────────────

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppInner />
    </QueryClientProvider>
  );
}
