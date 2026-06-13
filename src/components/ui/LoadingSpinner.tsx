// ─── Loading Spinner ──────────────────────────────────────────────────────────

interface Props { size?: 'sm' | 'md' | 'lg'; className?: string; }

export default function LoadingSpinner({ size = 'md', className = '' }: Props) {
  const sizes = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' };
  return (
    <div className={`inline-flex items-center justify-center ${className}`}>
      <div className={`${sizes[size]} rounded-full border-2 border-transparent animate-spin-slow`}
        style={{ borderTopColor: 'var(--gold)', borderRightColor: 'rgba(201,168,76,0.3)' }} />
    </div>
  );
}

export function PageLoader() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4"
      style={{ background: 'var(--ivory)' }}>
      <div className="relative">
        <div className="w-20 h-20 rounded-full gold-gradient opacity-10 animate-pulse" />
        <LoadingSpinner size="lg" className="absolute inset-0 m-auto" />
      </div>
      <p className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>Loading TravelVault…</p>
    </div>
  );
}
