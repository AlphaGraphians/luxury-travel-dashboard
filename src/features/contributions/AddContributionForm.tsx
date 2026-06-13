// ─── Add Contribution Form ────────────────────────────────────────────────────

import { useState } from 'react';
import { DollarSign, StickyNote } from 'lucide-react';

interface Props {
  onSubmit: (data: { amount: number; note?: string }) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
}

export default function AddContributionForm({ onSubmit, onCancel, loading }: Props) {
  const [amount, setAmount] = useState('');
  const [note,   setNote]   = useState('');
  const [error,  setError]  = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const num = parseFloat(amount);
    if (isNaN(num) || num <= 0) { setError('Please enter a valid amount.'); return; }
    try {
      await onSubmit({ amount: num, note: note.trim() || undefined });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to add contribution');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {/* Quick Amounts */}
      <div>
        <label className="block text-xs font-semibold mb-2 uppercase tracking-wide"
          style={{ color: 'var(--text-secondary)' }}>Quick Select</label>
        <div className="grid grid-cols-4 gap-2">
          {[100, 250, 500, 1000].map(v => (
            <button key={v} type="button" onClick={() => setAmount(v.toString())}
              className="py-2 rounded-xl text-xs font-semibold transition-all border"
              style={{
                background: amount === v.toString() ? 'var(--forest)' : 'rgba(26,60,46,0.06)',
                color:      amount === v.toString() ? 'var(--gold-light)' : 'var(--forest)',
                borderColor: amount === v.toString() ? 'var(--forest)' : 'rgba(201,168,76,0.2)',
              }}>
              ${v}
            </button>
          ))}
        </div>
      </div>

      {/* Custom Amount */}
      <div>
        <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wide flex items-center gap-1.5"
          style={{ color: 'var(--text-secondary)' }}>
          <DollarSign size={12} /> Custom Amount
        </label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 font-semibold text-sm"
            style={{ color: 'var(--gold-dark)' }}>$</span>
          <input type="number" value={amount} onChange={e => setAmount(e.target.value)}
            className="input-field pl-8" placeholder="0.00" step="0.01" min="0.01" required />
        </div>
      </div>

      {/* Note */}
      <div>
        <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wide flex items-center gap-1.5"
          style={{ color: 'var(--text-secondary)' }}>
          <StickyNote size={12} /> Note (optional)
        </label>
        <input type="text" value={note} onChange={e => setNote(e.target.value)}
          className="input-field" placeholder="e.g. June contribution" />
      </div>

      {error && (
        <div className="text-xs px-3 py-2 rounded-lg" style={{ background: 'rgba(192,57,43,0.1)', color: '#c0392b' }}>
          ⚠ {error}
        </div>
      )}

      <div className="p-3 rounded-xl text-xs" style={{ background: 'rgba(26,122,74,0.08)', color: '#1a7a4a' }}>
        💡 Contributions are immediately added to the pooled fund balance.
      </div>

      <div className="flex gap-3 pt-1">
        <button type="button" onClick={onCancel}
          className="btn-primary btn-ghost flex-1">Cancel</button>
        <button type="submit" disabled={loading}
          className="btn-primary btn-gold flex-1 disabled:opacity-60">
          {loading ? 'Adding…' : 'Add Contribution'}
        </button>
      </div>
    </form>
  );
}
