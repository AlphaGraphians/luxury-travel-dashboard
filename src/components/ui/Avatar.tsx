// ─── Avatar Component ─────────────────────────────────────────────────────────

interface Props {
  name: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  url?: string | null;
}

const sizes = {
  sm: 'w-7 h-7 text-xs',
  md: 'w-9 h-9 text-sm',
  lg: 'w-12 h-12 text-base',
  xl: 'w-16 h-16 text-xl',
};

const COLORS = [
  ['#1a3c2e', '#c9a84c'], ['#2a5c46', '#e8c96a'], ['#0f2318', '#a8873a'],
  ['#5a3a8a', '#e8c96a'], ['#1a7a4a', '#c9a84c'], ['#c0392b', '#fdf2e9'],
];

function getColor(name: string) {
  const idx = name.charCodeAt(0) % COLORS.length;
  return COLORS[idx];
}

export default function Avatar({ name, size = 'md', url }: Props) {
  const initials = name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
  const [bg, fg] = getColor(name);

  if (url) {
    return <img src={url} alt={name}
      className={`${sizes[size]} rounded-full object-cover ring-2 ring-gold`} />;
  }

  return (
    <div className={`${sizes[size]} rounded-full flex items-center justify-center font-bold flex-shrink-0`}
      style={{ background: bg, color: fg }}>
      {initials}
    </div>
  );
}
