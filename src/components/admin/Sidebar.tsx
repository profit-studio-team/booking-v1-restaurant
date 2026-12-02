import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Calendar,
  CalendarOff,
  ChefHat,
  ClipboardList,
  Clock4,
  LayoutDashboard,
  LogOut,
  Settings as SettingsIcon,
  Utensils,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useBusinessToday } from '../../hooks/useBusinessToday';
import { parseDateKey } from '../../lib/businessTime';

const NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/reservations', label: 'Reservations', icon: ClipboardList },
  { to: '/admin/tables', label: 'Restaurant Tables', icon: Utensils },
  { to: '/admin/menu', label: 'Menu Items', icon: ChefHat },
  { to: '/admin/hours', label: 'Business Hours', icon: Clock4 },
  { to: '/admin/blocked', label: 'Blocked Dates', icon: CalendarOff },
  { to: '/admin/settings', label: 'Restaurant Settings', icon: SettingsIcon },
];

export default function Sidebar() {
  const { signOut, user } = useAuth();
  const loc = useLocation();
  // The restaurant's day (device date only while the time zone setting loads).
  const today = parseDateKey(useBusinessToday());
  return (
    <aside className="sticky top-0 flex h-screen w-72 shrink-0 flex-col border-r border-ink-900/10 bg-cream-50">
      <div className="px-6 pt-7">
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-gold-500/40 bg-gradient-to-br from-gold-100 to-gold-300/40">
            <span className="font-display text-xl italic text-gold-700">M</span>
          </div>
          <div className="leading-tight">
            <div className="font-display text-lg tracking-tight text-ink-900">
              Maison Noir
            </div>
            <div className="mt-0.5 text-[9px] font-medium uppercase tracking-[0.28em] text-gold-700">
              Operator dashboard
            </div>
          </div>
        </Link>
      </div>

      <div className="mx-6 mt-7 flex items-center gap-3 rounded-2xl border border-ink-900/8 bg-cream-100/50 p-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-ink-900 text-cream-50">
          <Calendar className="h-4 w-4" />
        </div>
        <div className="leading-tight">
          <div className="text-[10px] uppercase tracking-[0.28em] text-ink-400">
            Today
          </div>
          <div className="text-sm font-medium text-ink-900">
            {today.toLocaleDateString('en-US', {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
            })}
          </div>
        </div>
      </div>

      <nav className="mt-7 flex-1 px-3">
        <div className="px-3 pb-2 text-[10px] uppercase tracking-[0.28em] text-ink-300">
          Workspace
        </div>
        <ul className="space-y-0.5">
          {NAV.map((n) => (
            <li key={n.to}>
              <NavLink
                to={n.to}
                end={n.end}
                className={({ isActive }) =>
                  `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-ink-900 text-cream-50 shadow-soft'
                      : 'text-ink-500 hover:bg-ink-900/5 hover:text-ink-900'
                  }`
                }
              >
                <n.icon className="h-4 w-4 opacity-90" />
                {n.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="border-t border-ink-900/8 px-4 py-4">
        <div className="flex items-center gap-3 rounded-xl px-2 py-2">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-gold-200 to-gold-400 text-ink-950">
            <span className="text-sm font-medium">
              {(user?.email ?? 'A')[0]?.toUpperCase()}
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-medium text-ink-900">
              {user?.email ?? 'Staff'}
            </div>
            <div className="text-[10px] uppercase tracking-[0.28em] text-ink-400">
              Administrator
            </div>
          </div>
          <button
            type="button"
            onClick={signOut}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-400 transition-colors hover:bg-ink-900/5 hover:text-ink-900"
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-3 px-2 text-[10px] uppercase tracking-[0.28em] text-ink-300">
          {loc.pathname}
        </div>
      </div>
    </aside>
  );
}
