import { useState } from 'react';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface Props {
  onSignIn: (email: string, password: string) => Promise<void>;
}

export default function LoginScreen({ onSignIn }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      window.location.reload();
    } catch (err: any) {
      setError(err.message || 'Sign in failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dvh flex items-center justify-center p-4 relative overflow-hidden" style={{ background: 'var(--ivory)' }}>
      {/* Background decoration - Same as before */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full opacity-5" style={{ background: 'var(--forest)' }} />
        <div className="absolute -bottom-48 -left-24 w-[500px] h-[500px] rounded-full opacity-5" style={{ background: 'var(--gold)' }} />
      </div>

      <div className="w-full max-w-md animate-scaleIn relative z-10">
        {/* Header Card */}
        <div className="forest-gradient rounded-2xl p-8 mb-4 text-center relative overflow-hidden">
          <div className="relative z-10">
            <div className="w-16 h-16 rounded-2xl gold-gradient mx-auto flex items-center justify-center text-3xl mb-4 animate-pulse-gold">✈️</div>
            <h1 className="text-3xl font-bold text-white mb-1" style={{ fontFamily: "'Playfair Display', serif" }}>TravelVault</h1>
            <p className="text-sm opacity-90 text-white font-medium">Group Travel Expense Dashboard</p>
          </div>
        </div>

        {/* Form Card */}
        <div className="glass-card rounded-2xl p-6">
          <h2 className="text-lg font-semibold mb-5 text-forest-dark" style={{ fontFamily: "'Playfair Display', serif" }}>Welcome back</h2>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wide text-gray-500">Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="input-field" placeholder="you@example.com" required autoComplete="email" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wide text-gray-500">Password</label>
              <div className="relative">
                <input type={showPass ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} className="input-field pr-12" placeholder="••••••••" required autoComplete="current-password" />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-3 text-gray-400">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            {error && <div className="text-xs px-3 py-2 rounded-lg bg-red-50 text-red-600">⚠ {error}</div>}
            
            {/* Using the original button classes that match your CSS */}
            <button type="submit" disabled={loading} className="btn-primary btn-forest w-full mt-1">
              {loading ? 'Signing in...' : <><LogIn size={16} /> Sign In</>}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}