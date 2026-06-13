// ─── Financial Data Hooks ─────────────────────────────────────────────────────

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  fetchExpenses, fetchContributions, fetchCategories, fetchProfiles,
  addExpense, addContribution, updateExpenseStatus, deleteExpense,
  updateUserRole, calculateFinancials, generateMemberReports,
  getCategoryBreakdown, getMonthlySpending,
} from '../lib/queryFunctions';
import type { UserRole, ExpenseStatus } from '../lib/database.types';

const STALE = 1000 * 30; // 30 s

// ─── Queries ──────────────────────────────────────────────────────────────────

export const useExpenses      = () => useQuery({ queryKey: ['expenses'],      queryFn: fetchExpenses,      staleTime: STALE });
export const useContributions = () => useQuery({ queryKey: ['contributions'], queryFn: fetchContributions, staleTime: STALE });
export const useCategories    = () => useQuery({ queryKey: ['categories'],    queryFn: fetchCategories,    staleTime: STALE * 10 });
export const useProfiles      = () => useQuery({ queryKey: ['profiles'],      queryFn: fetchProfiles,      staleTime: STALE });

// ─── Derived / Aggregated ─────────────────────────────────────────────────────

export function useFinancialSummary() {
  const { data: contributions = [] } = useContributions();
  const { data: expenses      = [] } = useExpenses();
  return calculateFinancials(contributions, expenses);
}

export function useMemberReports() {
  const { data: profiles      = [] } = useProfiles();
  const { data: contributions = [] } = useContributions();
  const { data: expenses      = [] } = useExpenses();
  return generateMemberReports(profiles, contributions, expenses);
}

export function useCategoryBreakdown() {
  const { data: expenses   = [] } = useExpenses();
  const { data: categories = [] } = useCategories();
  return getCategoryBreakdown(expenses, categories);
}

export function useMonthlySpending() {
  const { data: expenses = [] } = useExpenses();
  return getMonthlySpending(expenses);
}

// ─── Mutations ────────────────────────────────────────────────────────────────

export function useAddExpense() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: addExpense,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['expenses'] }),
  });
}

export function useAddContribution() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: addContribution,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['contributions'] }),
  });
}

export function useUpdateExpenseStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status, approvedBy }: { id: string; status: ExpenseStatus; approvedBy: string }) =>
      updateExpenseStatus(id, status, approvedBy),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['expenses'] }),
  });
}

export function useDeleteExpense() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteExpense,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['expenses'] }),
  });
}

export function useUpdateUserRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: UserRole }) => updateUserRole(userId, role),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['profiles'] }),
  });
}
