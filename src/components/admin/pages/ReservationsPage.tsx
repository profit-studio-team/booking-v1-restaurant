import { useEffect, useMemo, useState } from 'react';
import { format } from 'date-fns';
import { Filter, Mail, Phone, Search, Users } from 'lucide-react';
import { supabase } from '../../../lib/supabase';
import type {
  Reservation,
  ReservationStatus,
  RestaurantTable,
} from '../../../types/database';
import PageHeader from '../PageHeader';

const STATUSES: ReservationStatus[] = ['pending', 'confirmed', 'cancelled', 'completed'];

const STATUS_STYLE: Record<ReservationStatus, string> = {
  pending: 'bg-gold-100 text-gold-700 ring-1 ring-gold-300/40',
  confirmed: 'bg-emerald-100 text-emerald-700 ring-1 ring-emerald-300/40',
  cancelled: 'bg-burgundy-500/10 text-burgundy-700 ring-1 ring-burgundy-500/30',
  completed: 'bg-ink-900/8 text-ink-700 ring-1 ring-ink-900/15',
};

export default function ReservationsPage() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [tables, setTables] = useState<RestaurantTable[]>([]);
  const [filter, setFilter] = useState<'all' | ReservationStatus>('all');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    Promise.all([
      supabase
        .from('reservations')
        .select('*')
        .order('reservation_date', { ascending: false })
        .order('start_time', { ascending: false }),
      supabase.from('restaurant_tables').select('*'),
    ]).then(([r, t]) => {
      setReservations((r.data as Reservation[] | null) ?? []);
      setTables((t.data as RestaurantTable[] | null) ?? []);
      setLoading(false);
    });
  };

  useEffect(load, []);

  const tableMap = useMemo(
    () => new Map(tables.map((t) => [t.id, t])),
    [tables]
  );

  const filtered = useMemo(() => {
    return reservations.filter((r) => {
      if (filter !== 'all' && r.status !== filter) return false;
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return (
        r.full_name.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        (r.phone ?? '').toLowerCase().includes(q)
      );
    });
  }, [reservations, filter, query]);

  const counts = useMemo(() => {
    const c: Record<ReservationStatus, number> = {
      pending: 0,
      confirmed: 0,
      cancelled: 0,
      completed: 0,
    };
    for (const r of reservations) c[r.status]++;
    return c;
  }, [reservations]);

  async function setStatus(id: string, status: ReservationStatus) {
    const prev = reservations;
    setError(null);
    setReservations((rs) => rs.map((r) => (r.id === id ? { ...r, status } : r)));
    const { error } = await supabase.from('reservations').update({ status }).eq('id', id);
    if (error) {
      // Keep the previous status; 23P01 means the table is taken at that time.
      setReservations(prev);
      setError(
        error.code === '23P01'
          ? 'This time overlaps another booking.'
          : error.message || 'Could not update this reservation.'
      );
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Service"
        title="Reservations"
        subtitle="View, filter, and update every booking. Status changes are saved instantly."
      />

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[260px]">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-300" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, email, or phone…"
            className="field pl-11"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1.5 rounded-full border border-ink-900/8 bg-cream-50 p-1.5">
          <Pill
            active={filter === 'all'}
            onClick={() => setFilter('all')}
            label="All"
            count={reservations.length}
          />
          {STATUSES.map((s) => (
            <Pill
              key={s}
              active={filter === s}
              onClick={() => setFilter(s)}
              label={s[0].toUpperCase() + s.slice(1)}
              count={counts[s]}
            />
          ))}
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-burgundy-500/30 bg-burgundy-500/5 px-4 py-3 text-sm text-burgundy-700">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-ink-900/8 bg-cream-50 shadow-soft">
        <div className="grid grid-cols-12 border-b border-ink-900/8 bg-cream-100/50 px-6 py-3 text-[10px] uppercase tracking-[0.24em] text-ink-400">
          <div className="col-span-4">Guest</div>
          <div className="col-span-2">Date</div>
          <div className="col-span-1">Party</div>
          <div className="col-span-2">Table</div>
          <div className="col-span-3 text-right">Status</div>
        </div>

        {loading ? (
          <div className="px-6 py-16 text-center text-sm text-ink-400">
            Loading reservations…
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-6 py-20 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-ink-900/5 text-ink-400">
              <Filter className="h-5 w-5" />
            </div>
            <p className="mt-4 text-sm text-ink-400">
              No reservations match this view.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-ink-900/8">
            {filtered.map((r) => (
              <li
                key={r.id}
                className="grid grid-cols-12 items-center gap-3 px-6 py-5 transition-colors hover:bg-cream-100/40"
              >
                <div className="col-span-12 sm:col-span-4">
                  <div className="font-medium text-ink-900">{r.full_name}</div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-ink-400">
                    <span className="inline-flex items-center gap-1.5">
                      <Mail className="h-3 w-3" />
                      {r.email}
                    </span>
                    {r.phone && (
                      <span className="inline-flex items-center gap-1.5">
                        <Phone className="h-3 w-3" />
                        {r.phone}
                      </span>
                    )}
                  </div>
                  {r.special_requests && (
                    <div className="mt-2 max-w-md rounded-lg bg-cream-100/70 px-3 py-2 text-xs text-ink-500">
                      {r.special_requests}
                    </div>
                  )}
                </div>
                <div className="col-span-6 sm:col-span-2">
                  <div className="text-sm font-medium text-ink-900">
                    {format(new Date(`${r.reservation_date}T00:00:00`), 'MMM d, yyyy')}
                  </div>
                  <div className="text-xs text-ink-400">
                    {formatHHMM(r.start_time)} – {formatHHMM(r.end_time)}
                  </div>
                </div>
                <div className="col-span-3 sm:col-span-1">
                  <div className="inline-flex items-center gap-1.5 text-sm text-ink-700">
                    <Users className="h-3.5 w-3.5 text-ink-300" />
                    {r.party_size}
                  </div>
                </div>
                <div className="col-span-3 sm:col-span-2 text-sm text-ink-700">
                  {tableMap.get(r.table_id ?? '')?.table_name ?? (
                    <span className="text-ink-300">Unassigned</span>
                  )}
                </div>
                <div className="col-span-12 flex items-center justify-end gap-2 sm:col-span-3">
                  <span className={`badge ${STATUS_STYLE[r.status]}`}>
                    {r.status}
                  </span>
                  <select
                    aria-label={`Status for ${r.full_name}`}
                    value={r.status}
                    onChange={(e) => setStatus(r.id, e.target.value as ReservationStatus)}
                    className="field max-w-[160px] py-2 text-xs"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        Set {s}
                      </option>
                    ))}
                  </select>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function Pill({
  active,
  onClick,
  label,
  count,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  count: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-all ${
        active
          ? 'bg-ink-900 text-cream-50 shadow-soft'
          : 'text-ink-500 hover:bg-ink-900/5'
      }`}
    >
      {label}
      <span
        className={`rounded-full px-1.5 py-0.5 text-[10px] ${
          active ? 'bg-cream-50/15 text-cream-50' : 'bg-ink-900/8 text-ink-500'
        }`}
      >
        {count}
      </span>
    </button>
  );
}

function formatHHMM(t: string) {
  const [h, m] = t.split(':');
  const date = new Date();
  date.setHours(Number(h));
  date.setMinutes(Number(m));
  return format(date, 'h:mm a');
}
