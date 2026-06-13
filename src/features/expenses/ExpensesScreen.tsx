// ─── Expenses Screen ──────────────────────────────────────────────────────────

import { useState, useMemo } from 'react';
import { Plus, Search, Filter, Trash2, Check, X } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { useExpenses, useCategories, useAddExpense, useUpdateExpenseStatus, useDeleteExpense } from '../../hooks/useFinancials';
import type { Profile, ExpenseStatus } from '../../lib/database.types';
import { StatusBadge } from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import Modal from '../../components/ui/Modal';
import AddExpenseForm from './AddExpenseForm';

interface Props { user: Profile }

const fmt = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const STATUS_FILTERS: { value: ExpenseStatus | 'all'; label: string }[] = [
  { value: 'all',       label: 'All'        },
  { value: 'pending',   label: 'Pending'    },
  { value: 'approved',  label: 'Approved'   },
  { value: 'rejected',  label: 'Rejected'   },
];

export default function ExpensesScreen({ user }: Props) {
  const [modal,     setModal]     = useState(false);
  const [search,    setSearch]    = useState('');
  const [statusF,   setStatusF]   = useState<ExpenseStatus | 'all'>('all');
  const [catF,      setCatF]      = useState('all');
  const [showFilters, setShowFilters] = useState(false);

  const { data: expenses   = [], isLoading } = useExpenses();
  const { data: categories = []             } = useCategories();

  const addExpense       = useAddExpense();
  const updateStatus     = useUpdateExpenseStatus();
  const deleteExpenseMut = useDeleteExpense();

  const filtered = useMemo(() => {
    return expenses.filter(e => {
      const matchSearch = !search || e.description.toLowerCase().includes(search.toLowerCase()) ||
        e.profiles?.full_name.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusF === 'all' || e.status === statusF;
      const matchCat    = catF === 'all'   || e.category_id === catF;
      return matchSearch && matchStatus && matchCat;
    });
  }, [expenses, search, statusF, catF]);

  const handleAdd = async (data: { category_id: string; amount: number; description: string }) => {
    await addExpense.mutateAsync({ ...data, user_id: user.id });
    toast.success('Expense submitted for approval!');
    setModal(false);
  };

  const handleApprove = async (id: string) => {
    await updateStatus.mutateAsync({ id, status: 'approved', approvedBy: user.id });
    toast.success('Expense approved ✓');
  };

  const handleReject = async (id: string) => {
    await updateStatus.mutateAsync({ id, status: 'rejected', approvedBy: user.id });
    toast.error('Expense rejected');
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this expense? This cannot be undone.')) return;
    await deleteExpenseMut.mutateAsync(id);
    toast.success('Expense deleted');
  };

  const totalFiltered = filtered.reduce((s, e) => s + (e.status === 'approved' ? e.amount : 0), 0);

  return (
    <div className="flex flex-col gap-4 animate-fadeIn">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold" style={{ color: 'var(--forest-dark)', fontFamily: "'Playfair Display', serif" }}>
            Expenses
          </h2>
          <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
            {filtered.length} records · {fmt(totalFiltered)} approved
          </p>
        </div>
        {(user.role === 'admin' || user.role === 'moderator') && (
          <button onClick={() => setModal(true)}
            className="btn-primary btn-gold fab-shadow flex items-center gap-2">
            <Plus size={16} /> Add
          </button>
        )}
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col gap-3">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
            <input value={search} onChange={e => setSearch(e.target.value)}
              className="input-field pl-9" placeholder="Search expenses…" />
          </div>
          <button onClick={() => setShowFilters(f => !f)}
            className={`btn-primary btn-ghost flex items-center gap-1.5 px-3 ${showFilters ? 'border-amber-400' : ''}`}>
            <Filter size={15} /> Filters
          </button>
        </div>

        {showFilters && (
          <div className="glass-card rounded-xl p-3 flex flex-col gap-3 animate-fadeIn">
            <div>
              <p className="text-xs font-semibold mb-2 uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>Status</p>
              <div className="flex gap-2 flex-wrap">
                {STATUS_FILTERS.map(f => (
                  <button key={f.value} onClick={() => setStatusF(f.value)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all border
                      ${statusF === f.value ? 'border-current' : 'border-transparent'}`}
                    style={{
                      background: statusF === f.value ? 'var(--forest)' : 'rgba(26,60,46,0.06)',
                      color:      statusF === f.value ? 'var(--ivory)' : 'var(--forest)',
                    }}>
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold mb-2 uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>Category</p>
              <div className="flex gap-2 flex-wrap">
                <button onClick={() => setCatF('all')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-all ${catF === 'all' ? 'border-current' : 'border-transparent'}`}
                  style={{ background: catF === 'all' ? 'var(--forest)' : 'rgba(26,60,46,0.06)', color: catF === 'all' ? 'var(--ivory)' : 'var(--forest)' }}>
                  All
                </button>
                {categories.map(c => (
                  <button key={c.id} onClick={() => setCatF(c.id)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-all flex items-center gap-1 ${catF === c.id ? 'border-current' : 'border-transparent'}`}
                    style={{ background: catF === c.id ? c.color : 'rgba(26,60,46,0.06)', color: catF === c.id ? 'white' : 'var(--forest)' }}>
                    {c.icon} {c.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Expense List */}
      <div className="glass-card rounded-2xl overflow-hidden">
        {isLoading ? (
          <div className="p-5 flex flex-col gap-3">
            {[1,2,3,4,5].map(i => <div key={i} className="skeleton h-16 w-full rounded-xl" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-4xl mb-3">🔍</p>
            <p className="font-medium" style={{ color: 'var(--forest-dark)' }}>No expenses found</p>
          </div>
        ) : (
          <div>
            {filtered.map(exp => (
              <div key={exp.id} className="px-4 py-4 border-b last:border-0 flex items-start gap-3 hover:bg-amber-50/20 transition-colors"
                style={{ borderColor: 'rgba(201,168,76,0.08)' }}>

                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0 mt-0.5"
                  style={{ background: `${exp.categories?.color || '#1a3c2e'}15` }}>
                  {exp.categories?.icon || '📌'}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold leading-tight" style={{ color: 'var(--text-primary)' }}>
                      {exp.description}
                    </p>
                    <span className="text-sm font-bold flex-shrink-0" style={{ color: 'var(--forest-dark)' }}>
                      {fmt(exp.amount)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                    <div className="flex items-center gap-1">
                      <Avatar name={exp.profiles?.full_name || 'U'} size="sm" />
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        {exp.profiles?.full_name || 'Unknown'}
                      </span>
                    </div>
                    <span style={{ color: 'var(--text-muted)' }}>·</span>
                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      {format(new Date(exp.created_at), 'MMM d, yyyy')}
                    </span>
                    <span style={{ color: 'var(--text-muted)' }}>·</span>
                    <StatusBadge status={exp.status} />
                  </div>

                  {user.role === 'admin' && exp.status === 'pending' && (
                    <div className="flex gap-2 mt-2">
                      <button onClick={() => handleApprove(exp.id)}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all"
                        style={{ background: 'rgba(26,122,74,0.1)', color: '#1a7a4a' }}>
                        <Check size={12} /> Approve
                      </button>
                      <button onClick={() => handleReject(exp.id)}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all"
                        style={{ background: 'rgba(192,57,43,0.1)', color: '#c0392b' }}>
                        <X size={12} /> Reject
                      </button>
                    </div>
                  )}
                </div>

                {(user.role === 'admin' || (user.role === 'moderator' && exp.user_id === user.id) || exp.user_id === user.id) && exp.status === 'pending' && (
                  <button onClick={() => handleDelete(exp.id)}
                    className="p-1.5 rounded-lg transition-all flex-shrink-0 mt-0.5"
                    style={{ color: 'var(--text-muted)' }}
                    title="Delete expense">
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title="Log New Expense">
        <AddExpenseForm onSubmit={handleAdd} onCancel={() => setModal(false)} loading={addExpense.isPending} />
      </Modal>
    </div>
  );
}