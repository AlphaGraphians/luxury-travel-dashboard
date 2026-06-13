// ─── Bottom Navigation ────────────────────────────────────────────────────────

import { LayoutDashboard, Receipt, PieChart, Users, ShieldCheck } from 'lucide-react';

interface Props {
  current: string;
  onNavigate: (page: string) => void;
  isAdmin: boolean;
}

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'expenses',  label: 'Expenses',  icon: Receipt         },
  { id: 'reports',   label: 'Reports',   icon: PieChart        },
  { id: 'members',   label: 'Members',   icon: Users           },
];

export default function BottomNav({ current, onNavigate, isAdmin }: Props) {
  const items = isAdmin
    ? [...navItems, { id: 'admin', label: 'Admin', icon: ShieldCheck }]
    : navItems;

  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 glass-dark pb-safe"
      style={{ borderTop: '1px solid rgba(201,168,76,0.2)' }}>
      <div className="flex items-stretch justify-around">
        {items.map(({ id, label, icon: Icon }) => {
          const active = current === id;
          return (
            <button key={id} onClick={() => onNavigate(id)}
              className={`flex flex-col items-center gap-0.5 flex-1 py-3 transition-all duration-200
                ${active ? 'nav-item-active' : 'nav-item'}`}
              aria-label={label} aria-current={active ? 'page' : undefined}>
              <div className={`relative transition-all duration-200 ${active ? 'scale-110' : ''}`}>
                <Icon size={22} strokeWidth={active ? 2.2 : 1.8} />
                {active && (
                  <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full gold-gradient" />
                )}
              </div>
              <span className="text-[10px] font-semibold tracking-wide">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
