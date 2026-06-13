// ─── Query Functions (Supabase + Demo Fallback) ───────────────────────────────
/* eslint-disable @typescript-eslint/no-explicit-any */

import { supabase } from './supabase';
import type { Profile, Category, Contribution, Expense, UserRole, ExpenseStatus } from './database.types';
import {
  MOCK_USERS, MOCK_CATEGORIES, MOCK_CONTRIBUTIONS, MOCK_EXPENSES,
  enrichExpenses, enrichContributions,
} from './mockData';

export const isDemoMode =
  !(import.meta as any).env?.VITE_SUPABASE_URL ||
  (import.meta as any).env?.VITE_SUPABASE_URL === 'https://placeholder.supabase.co' ||
  (import.meta as any).env?.VITE_SUPABASE_URL === '';

// ─── Auth ─────────────────────────────────────────────────────────────────────

export async function getCurrentUser(): Promise<Profile | null> {
  if (isDemoMode) return MOCK_USERS[0];
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await (supabase as any).from('profiles').select('*').eq('id', user.id).single();
  return data as Profile | null;
}

export async function signIn(email: string, password: string) {
  if (isDemoMode) {
    const user = MOCK_USERS.find(u => u.email === email);
    if (!user) throw new Error('User not found. Demo emails: admin@travelvault.app, marco@travelvault.app, sofia@travelvault.app, james@travelvault.app');
    return { user };
  }
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function signUp(email: string, password: string, fullName: string) {
  if (isDemoMode) throw new Error('Sign up is disabled in demo mode.');
  const { data, error } = await supabase.auth.signUp({
    email, password,
    options: { data: { full_name: fullName } },
  });
  if (error) throw error;
  return data;
}

export async function signOut(): Promise<void> {
  if (isDemoMode) return;
  await supabase.auth.signOut();
}

// ─── Profiles ─────────────────────────────────────────────────────────────────

export async function fetchProfiles(): Promise<Profile[]> {
  if (isDemoMode) return [...MOCK_USERS];
  const { data, error } = await (supabase as any)
    .from('profiles').select('*').order('created_at', { ascending: true });
  if (error) throw error;
  return data as Profile[];
}

export async function updateUserRole(userId: string, role: UserRole): Promise<void> {
  if (isDemoMode) {
    const u = MOCK_USERS.find(u => u.id === userId);
    if (u) u.role = role;
    return;
  }
  const { error } = await (supabase as any).from('profiles').update({ role }).eq('id', userId);
  if (error) throw error;
}

// ─── Categories ───────────────────────────────────────────────────────────────

export async function fetchCategories(): Promise<Category[]> {
  if (isDemoMode) return MOCK_CATEGORIES;
  const { data, error } = await (supabase as any).from('categories').select('*').order('name');
  if (error) throw error;
  return data as Category[];
}

// ─── Contributions ────────────────────────────────────────────────────────────

export async function fetchContributions(): Promise<Contribution[]> {
  if (isDemoMode) return enrichContributions([...MOCK_CONTRIBUTIONS]);
  const { data, error } = await (supabase as any)
    .from('contributions')
    .select('*, profiles(id, full_name, email, avatar_url, role, created_at)')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data as Contribution[];
}

export async function addContribution(payload: { user_id: string; amount: number; note?: string }): Promise<void> {
  if (isDemoMode) {
    MOCK_CONTRIBUTIONS.unshift({
      id: `con_${Date.now()}`,
      user_id: payload.user_id,
      amount: payload.amount,
      note: payload.note || null,
      created_at: new Date().toISOString(),
    });
    return;
  }
  const { error } = await (supabase as any).from('contributions').insert(payload);
  if (error) throw error;
}

// ─── Expenses ─────────────────────────────────────────────────────────────────

export async function fetchExpenses(): Promise<Expense[]> {
  if (isDemoMode) return enrichExpenses([...MOCK_EXPENSES]);
  const { data, error } = await (supabase as any)
    .from('expenses')
    .select('*, profiles(id, full_name, email, avatar_url, role, created_at), categories(id, name, icon, color, created_at)')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data as Expense[];
}

export async function addExpense(payload: {
  user_id: string;
  category_id: string;
  amount: number;
  description: string;
}): Promise<void> {
  if (isDemoMode) {
    MOCK_EXPENSES.unshift({
      id: `e_${Date.now()}`,
      user_id: payload.user_id,
      category_id: payload.category_id,
      amount: payload.amount,
      description: payload.description,
      status: 'pending',
      receipt_url: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      approved_by: null,
    });
    return;
  }
  const { error } = await (supabase as any).from('expenses').insert({ ...payload, status: 'pending' });
  if (error) throw error;
}

export async function updateExpenseStatus(
  expenseId: string,
  status: ExpenseStatus,
  approvedBy: string
): Promise<void> {
  if (isDemoMode) {
    const e = MOCK_EXPENSES.find(ex => ex.id === expenseId);
    if (e) {
      e.status = status;
      e.approved_by = status === 'approved' ? approvedBy : null;
      e.updated_at  = new Date().toISOString();
    }
    return;
  }
  const { error } = await (supabase as any)
    .from('expenses')
    .update({ status, approved_by: approvedBy, updated_at: new Date().toISOString() })
    .eq('id', expenseId);
  if (error) throw error;
}

export async function deleteExpense(expenseId: string): Promise<void> {
  if (isDemoMode) {
    const idx = MOCK_EXPENSES.findIndex(e => e.id === expenseId);
    if (idx !== -1) MOCK_EXPENSES.splice(idx, 1);
    return;
  }
  const { error } = await (supabase as any).from('expenses').delete().eq('id', expenseId);
  if (error) throw error;
}

// ─── Financial Aggregation ────────────────────────────────────────────────────

export interface FinancialSummary {
  totalPooled: number;
  totalSpent: number;
  remaining: number;
  pendingAmount: number;
  contributionCount: number;
  expenseCount: number;
}

export function calculateFinancials(
  contributions: Contribution[],
  expenses: Expense[]
): FinancialSummary {
  const totalPooled   = contributions.reduce((s, c) => s + c.amount, 0);
  const totalSpent    = expenses.filter(e => e.status === 'approved').reduce((s, e) => s + e.amount, 0);
  const pendingAmount = expenses.filter(e => e.status === 'pending').reduce((s, e)  => s + e.amount, 0);
  return {
    totalPooled,
    totalSpent,
    remaining: totalPooled - totalSpent,
    pendingAmount,
    contributionCount: contributions.length,
    expenseCount: expenses.filter(e => e.status === 'approved').length,
  };
}

// ─── Reports ──────────────────────────────────────────────────────────────────

export interface MemberReport {
  profile: Profile;
  totalContributed: number;
  totalSpent: number;
  netBalance: number;
  expenseCount: number;
  contributionCount: number;
}

export function generateMemberReports(
  profiles: Profile[],
  contributions: Contribution[],
  expenses: Expense[]
): MemberReport[] {
  return profiles.map(profile => {
    const memberContribs  = contributions.filter(c => c.user_id === profile.id);
    const memberExpenses  = expenses.filter(e => e.user_id === profile.id && e.status === 'approved');
    const totalContributed = memberContribs.reduce((s, c) => s + c.amount, 0);
    const totalSpent       = memberExpenses.reduce((s, e) => s + e.amount, 0);
    return {
      profile,
      totalContributed,
      totalSpent,
      netBalance: totalContributed - totalSpent,
      expenseCount: memberExpenses.length,
      contributionCount: memberContribs.length,
    };
  });
}

// ─── Chart Helpers ────────────────────────────────────────────────────────────

export function getCategoryBreakdown(expenses: Expense[], categories: Category[]) {
  const approved = expenses.filter(e => e.status === 'approved');
  const catMap: Record<string, number> = {};
  approved.forEach(e => {
    const key = e.category_id || 'other';
    catMap[key] = (catMap[key] || 0) + e.amount;
  });
  return Object.entries(catMap).map(([catId, amount]) => {
    const cat = categories.find(c => c.id === catId);
    return { name: cat?.name || 'Other', value: amount, icon: cat?.icon || '📌', color: cat?.color || '#4a4a4a' };
  }).sort((a, b) => b.value - a.value);
}

export function getMonthlySpending(expenses: Expense[]) {
  const approved = expenses.filter(e => e.status === 'approved');
  const monthMap: Record<string, number> = {};
  approved.forEach(e => {
    const month = e.created_at.slice(0, 7);
    monthMap[month] = (monthMap[month] || 0) + e.amount;
  });
  return Object.entries(monthMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, amount]) => ({
      month: new Date(month + '-01').toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
      amount,
    }));
}
