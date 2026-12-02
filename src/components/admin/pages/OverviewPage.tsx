import { useEffect, useMemo, useState } from 'react';
import { format } from 'date-fns';
import {
  Calendar,
  CheckCircle2,
  ChefHat,
  Clock,
  Users,
  Utensils,
} from 'lucide-react';
import { supabase } from '../../../lib/supabase';
import type {
  MenuItem,
  Reservation,
  RestaurantTable,
} from '../../../types/database';
import PageHeader from '../PageHeader';
import { useBusinessToday } from '../../../hooks/useBusinessToday';
import { parseDateKey } from '../../../lib/businessTime';

const STATUS_STYLE: Record<string, string> = {
  pending: 'bg-gold-100 text-gold-700',
  confirmed: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-burgundy-500/10 text-burgundy-700',
  completed: 'bg-ink-900/8 text-ink-700',
};

export default function OverviewPage() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [tables, setTables] = useState<RestaurantTable[]>([]);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      supabase.from('reservations').select('*').order('reservation_date', { ascending: true }),
      supabase.from('restaurant_tables').select('*'),
      supabase.from('menu_items').select('*'),
    ]).then(([r, t, m]) => {
      if (!mounted) return;
      setReservations((r.data as Reservation[] | null) ?? []);
      setTables((t.data as RestaurantTable[] | null) ?? []);
      setMenu((m.data as MenuItem[] | null) ?? []);
      setLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const today = useBusinessToday();

  const stats = useMemo(() => {
    const todays = reservations.filter((r) => r.reservation_date === today && r.status !== 'cancelled');
    const upcoming = reservations.filter(
      (r) => r.reservation_date >= today && r.status !== 'cancelled'
    );
    const pending = reservations.filter((r) => r.status === 'pending');
    const confirmed = reservations.filter((r) => r.status === 'confirmed');
    const activeTables = tables.filter((t) => t.is_active);
    const featuredMenu = menu.filter((m) => m.is_featured && m.is_active);
    return { todays, upcoming, pending, confirmed, activeTables, featuredMenu };
  }, [reservations, tables, menu, today]);

  const todaysList = useMemo(
    () =>
      [...stats.todays].sort((a, b) => a.start_time.localeCompare(b.start_time)),
    [stats.todays]
  );

  const upcomingList = useMemo(
    () =>
      [...stats.upcoming]
        .sort((a, b) =>
          (a.reservation_date + a.start_time).localeCompare(b.reservation_date + b.start_time)
        )
        .slice(0, 6),
    [stats.upcoming]
  );

  const tableMap = useMemo(
    () => new Map(tables.map((t) => [t.id, t.table_name])),
    [tables]
  );

  const cards = [
    {
      label: 'Reservations today',
      value: stats.todays.length,
      hint: `${stats.todays.reduce((s, r) => s + r.party_size, 0)} guests expected`,
      icon: Calendar,
      tone: 'from-gold-200/60 to-gold-400/20',
    },
    {
      label: 'Upcoming',
      value: stats.upcoming.length,
      hint: 'across all upcoming dates',
      icon: Clock,
      tone: 'from-cream-200 to-cream-300/40',
    },
    {
      label: 'Pending',
      value: stats.pending.length,
      hint: 'awaiting confirmation',
      icon: Users,
      tone: 'from-burgundy-500/30 to-burgundy-500/10',
    },
    {
      label: 'Confirmed',
      value: stats.confirmed.length,
      hint: 'all-time',
      icon: CheckCircle2,
      tone: 'from-emerald-200/60 to-emerald-300/20',
    },
    {
      label: 'Active tables',
      value: stats.activeTables.length,
      hint: `${stats.activeTables.reduce((s, t) => s + t.capacity, 0)} seats`,
      icon: Utensils,
      tone: 'from-cream-200 to-cream-300/40',
    },
    {
      label: 'Featured menu items',
      value: stats.featuredMenu.length,
      hint: `${menu.filter((m) => m.is_active).length} active in total`,
      icon: ChefHat,
      tone: 'from-gold-200/60 to-gold-400/20',
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Tonight at the house"
        title="Overview"
        subtitle="A quick read on tonight's service and what's coming up."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
        {cards.map((c) => (
          <div
            key={c.label}
            className="relative overflow-hidden rounded-2xl border border-ink-900/8 bg-cream-50 p-6 shadow-soft"
          >
            <div
              className={`pointer-events-none absolute -top-12 -right-12 h-40 w-40 rounded-full bg-gradient-to-br ${c.tone} opacity-70 blur-2xl`}
            />
            <div className="relative flex items-start justify-between">
              <div>
                <div className="text-[10px] uppercase tracking-[0.28em] text-ink-400">
                  {c.label}
                </div>
                <div className="mt-3 font-display text-5xl text-ink-900">
                  {loading ? '—' : c.value}
                </div>
                <div className="mt-2 text-xs text-ink-400">{c.hint}</div>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink-900 text-cream-50">
                <c.icon className="h-4 w-4" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-ink-900/8 bg-cream-50 shadow-soft lg:col-span-7">
          <div className="flex items-baseline justify-between border-b border-ink-900/8 px-6 py-5">
            <div>
              <div className="text-[10px] uppercase tracking-[0.28em] text-ink-400">
                Tonight's reservations
              </div>
              <div className="mt-1 font-display text-2xl text-ink-900">
                {format(parseDateKey(today), 'EEEE, MMMM d')}
              </div>
            </div>
            <div className="text-xs text-ink-400">
              {todaysList.length} {todaysList.length === 1 ? 'booking' : 'bookings'}
            </div>
          </div>
          {todaysList.length === 0 ? (
            <div className="px-6 py-16 text-center text-sm text-ink-400">
              No reservations scheduled for tonight.
            </div>
          ) : (
            <ul className="divide-y divide-ink-900/8">
              {todaysList.map((r) => (
                <li key={r.id} className="flex items-center gap-4 px-6 py-4">
                  <div className="flex h-12 w-14 flex-col items-center justify-center rounded-xl bg-ink-900 text-cream-50">
                    <span className="font-display text-lg leading-none">
                      {formatHHMM(r.start_time)}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate font-medium text-ink-900">
                        {r.full_name}
                      </span>
                      <span
                        className={`badge ${STATUS_STYLE[r.status] ?? STATUS_STYLE.pending}`}
                      >
                        {r.status}
                      </span>
                    </div>
                    <div className="mt-0.5 truncate text-xs text-ink-400">
                      {r.party_size} guests · {tableMap.get(r.table_id ?? '') ?? 'Table TBA'}
                      {r.special_requests ? ` · ${r.special_requests}` : ''}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-ink-900/8 bg-ink-950 text-cream-50 shadow-soft lg:col-span-5">
          <div className="border-b border-cream-50/10 px-6 py-5">
            <div className="text-[10px] uppercase tracking-[0.28em] text-gold-300">
              Upcoming
            </div>
            <div className="mt-1 font-display text-2xl">Next on the books</div>
          </div>
          {upcomingList.length === 0 ? (
            <div className="px-6 py-16 text-center text-sm text-cream-100/60">
              Nothing on the books yet.
            </div>
          ) : (
            <ul className="divide-y divide-cream-50/10">
              {upcomingList.map((r) => (
                <li key={r.id} className="flex items-center gap-4 px-6 py-4">
                  <div className="flex w-14 flex-col items-center text-cream-50">
                    <span className="text-[10px] uppercase tracking-[0.24em] text-gold-300">
                      {format(new Date(`${r.reservation_date}T00:00:00`), 'MMM')}
                    </span>
                    <span className="font-display text-2xl leading-none">
                      {format(new Date(`${r.reservation_date}T00:00:00`), 'd')}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="truncate text-sm font-medium">
                      {r.full_name}
                    </div>
                    <div className="text-xs text-cream-100/65">
                      {formatHHMM(r.start_time)} · {r.party_size} guests
                    </div>
                  </div>
                  <span
                    className={`badge ${STATUS_STYLE[r.status] ?? STATUS_STYLE.pending}`}
                  >
                    {r.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function formatHHMM(t: string) {
  const [h, m] = t.split(':');
  const date = new Date();
  date.setHours(Number(h));
  date.setMinutes(Number(m));
  return format(date, 'h:mm a');
}
