// ─── Mock Data Store for Demo Mode ───────────────────────────────────────────
// When Supabase is not configured, the app runs in demo mode with this data.

import type { Profile, Category, Contribution, Expense } from './database.types';

export const MOCK_USERS: Profile[] = [
  { id: 'u1', email: 'admin@travelvault.app', full_name: 'Alexandra Chen', avatar_url: null, role: 'admin',  created_at: '2024-01-01T00:00:00Z' },
  { id: 'u2', email: 'marco@travelvault.app', full_name: 'Marco Rossi',    avatar_url: null, role: 'member', created_at: '2024-01-02T00:00:00Z' },
  { id: 'u3', email: 'sofia@travelvault.app', full_name: 'Sofia Martinez', avatar_url: null, role: 'member', created_at: '2024-01-03T00:00:00Z' },
  { id: 'u4', email: 'james@travelvault.app', full_name: 'James Okafor',   avatar_url: null, role: 'member', created_at: '2024-01-04T00:00:00Z' },
];

export const MOCK_CATEGORIES: Category[] = [
  { id: 'c1', name: 'Flights',       icon: '✈️',  color: '#1a3c2e', created_at: '2024-01-01T00:00:00Z' },
  { id: 'c2', name: 'Accommodation', icon: '🏨',  color: '#2a5c46', created_at: '2024-01-01T00:00:00Z' },
  { id: 'c3', name: 'Food & Dining', icon: '🍽️', color: '#c9a84c', created_at: '2024-01-01T00:00:00Z' },
  { id: 'c4', name: 'Transport',     icon: '🚗',  color: '#a8873a', created_at: '2024-01-01T00:00:00Z' },
  { id: 'c5', name: 'Activities',    icon: '🎭',  color: '#1a7a4a', created_at: '2024-01-01T00:00:00Z' },
  { id: 'c6', name: 'Shopping',      icon: '🛍️', color: '#5a3a8a', created_at: '2024-01-01T00:00:00Z' },
  { id: 'c7', name: 'Other',         icon: '📌',  color: '#4a4a4a', created_at: '2024-01-01T00:00:00Z' },
];

export const MOCK_CONTRIBUTIONS: Contribution[] = [
  { id: 'con1', user_id: 'u1', amount: 1500, note: 'Initial deposit',       created_at: '2024-06-01T10:00:00Z' },
  { id: 'con2', user_id: 'u2', amount: 1200, note: 'June contribution',     created_at: '2024-06-02T11:00:00Z' },
  { id: 'con3', user_id: 'u3', amount: 1000, note: 'My share',              created_at: '2024-06-03T09:00:00Z' },
  { id: 'con4', user_id: 'u4', amount: 800,  note: 'Partial – rest later', created_at: '2024-06-04T14:00:00Z' },
  { id: 'con5', user_id: 'u1', amount: 500,  note: 'Top-up',               created_at: '2024-06-10T16:00:00Z' },
  { id: 'con6', user_id: 'u4', amount: 400,  note: 'Remaining balance',    created_at: '2024-06-15T12:00:00Z' },
];

export const MOCK_EXPENSES: Expense[] = [
  { id: 'e1',  user_id: 'u1', category_id: 'c1', amount: 1200, description: 'Return flights – Paris CDG',        status: 'approved', receipt_url: null, created_at: '2024-06-05T10:00:00Z', updated_at: '2024-06-05T12:00:00Z', approved_by: 'u1' },
  { id: 'e2',  user_id: 'u2', category_id: 'c2', amount: 850,  description: 'Hotel Majestic – 3 nights',        status: 'approved', receipt_url: null, created_at: '2024-06-06T11:00:00Z', updated_at: '2024-06-06T13:00:00Z', approved_by: 'u1' },
  { id: 'e3',  user_id: 'u3', category_id: 'c3', amount: 320,  description: 'Group dinner at La Terrasse',      status: 'approved', receipt_url: null, created_at: '2024-06-07T19:00:00Z', updated_at: '2024-06-07T20:00:00Z', approved_by: 'u1' },
  { id: 'e4',  user_id: 'u4', category_id: 'c4', amount: 180,  description: 'Airport transfers x4',             status: 'approved', receipt_url: null, created_at: '2024-06-08T08:00:00Z', updated_at: '2024-06-08T09:00:00Z', approved_by: 'u1' },
  { id: 'e5',  user_id: 'u1', category_id: 'c5', amount: 240,  description: 'Eiffel Tower & Louvre tickets',   status: 'approved', receipt_url: null, created_at: '2024-06-09T14:00:00Z', updated_at: '2024-06-09T15:00:00Z', approved_by: 'u1' },
  { id: 'e6',  user_id: 'u2', category_id: 'c3', amount: 95,   description: 'Breakfast at Café de Flore',      status: 'pending',  receipt_url: null, created_at: '2024-06-10T09:00:00Z', updated_at: '2024-06-10T09:00:00Z', approved_by: null },
  { id: 'e7',  user_id: 'u3', category_id: 'c6', amount: 420,  description: 'Souvenirs & gifts',               status: 'pending',  receipt_url: null, created_at: '2024-06-11T16:00:00Z', updated_at: '2024-06-11T16:00:00Z', approved_by: null },
  { id: 'e8',  user_id: 'u4', category_id: 'c4', amount: 65,   description: 'Metro cards – weekly pass x4',   status: 'pending',  receipt_url: null, created_at: '2024-06-12T10:00:00Z', updated_at: '2024-06-12T10:00:00Z', approved_by: null },
  { id: 'e9',  user_id: 'u1', category_id: 'c5', amount: 380,  description: 'Seine river cruise – sunset',     status: 'rejected', receipt_url: null, created_at: '2024-06-08T20:00:00Z', updated_at: '2024-06-09T08:00:00Z', approved_by: null },
  { id: 'e10', user_id: 'u2', category_id: 'c7', amount: 150,  description: 'Travel insurance top-up',         status: 'approved', receipt_url: null, created_at: '2024-06-04T11:00:00Z', updated_at: '2024-06-04T12:00:00Z', approved_by: 'u1' },
];

// Attach profile & category joins
export function enrichExpenses(expenses: Expense[]): Expense[] {
  return expenses.map(e => ({
    ...e,
    profiles:   MOCK_USERS.find(u => u.id === e.user_id),
    categories: MOCK_CATEGORIES.find(c => c.id === e.category_id),
  }));
}

export function enrichContributions(contributions: Contribution[]): Contribution[] {
  return contributions.map(c => ({
    ...c,
    profiles: MOCK_USERS.find(u => u.id === c.user_id),
  }));
}
