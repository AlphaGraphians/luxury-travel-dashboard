// ─── Add Expense Form ─────────────────────────────────────────────────────────

import { useState } from 'react';
import { useCategories } from '../../hooks/useFinancials';
import { DollarSign, FileText, Tag } from 'lucide-react';

interface Props {
  onSubmit: (data: { category_id: string; amount: number; description: string }) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
}

export default function AddExpenseForm({ onSubmit, onCancel, loading }: Props) {
  const { data: categories = [] } = useCategories();
  const [categoryId,  setCategoryId]  = useState(categories[0]?.id || '');
  const [amount,      setAmount]      = useState('');
  const [description, setDescription] = useState('');
  const [error,       setError]       = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const num = parseFloat(amount);
    if (isNaN(num) || num <= 0) { setError('Please enter a valid amount.'); return; }
    if (!description.trim())    { setError('Description is required.');     return; }
    if (!categoryId)            { setError('Please select a category.');    return; }
    try {
      await onSubmit({ category_id: categoryId, amount: num, description: description.trim() });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to add expense');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {/* Category */}
      <div>
        <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wide flex items-center gap-1.5"
          style={{ color: 'var(--text-secondary)' }}>
          <Tag size={12} /> Category
        </label>
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
          {categories.map(cat => (
            <button key={cat.id} type="button"
              onClick={() => setCategoryId(cat.id)}
              className={`flex flex-col items-center gap-1 p-2.5 rounded-xl text-center transition-all text-xs font-medium border-2
                ${categoryId === cat.id ? 'border-current' : 'border-transparent'}`}
              style={{
                background: categoryId === cat.id ? `${cat.color}18` : 'rgba(26,60,46,0.05)',
                color: categoryId === cat.id ? cat.color : 'var(--text-secondary)',
                borderColor: categoryId === cat.id ? cat.color : 'transparent',
              }}>
              <span className="text-xl">{cat.icon}</span>
              <span className="leading-tight">{cat.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Amount */}
      <div>
        <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wide flex items-center gap-1.5"
          style={{ color: 'var(--text-secondary)' }}>
          <DollarSign size={12} /> Amount
        </label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 font-semibold text-sm"
            style={{ color: 'var(--gold-dark)' }}>$</span>
          <input type="number" value={amount} onChange={e => setAmount(e.target.value)}
            className="input-field pl-8" placeholder="0.00" step="0.01" min="0.01" required />
        </div>
      </div>

      {/* Description */}
      <div>
        <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wide flex items-center gap-1.5"
          style={{ color: 'var(--text-secondary)' }}>
          <FileText size={12} /> Description
        </label>
        <textarea value={description} onChange={e => setDescription(e.target.value)}
          className="input-field resize-none" rows={3}
          placeholder="What was this expense for?" required />
      </div>

      {error && (
        <div className="text-xs px-3 py-2 rounded-lg" style={{ background: 'rgba(192,57,43,0.1)', color: '#c0392b' }}>
          ⚠ {error}
        </div>
      )}

      <div className="flex gap-3 pt-1">
        <button type="button" onClick={onCancel}
          className="btn-primary btn-ghost flex-1">Cancel</button>
        <button type="submit" disabled={loading}
          className="btn-primary btn-forest flex-1 disabled:opacity-60">
          {loading ? 'Submitting…' : 'Submit Expense'}
        </button>
      </div>
    </form>
  );
}
