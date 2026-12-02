import { useEffect, useId, useState } from 'react';
import { format } from 'date-fns';
import { CalendarOff, Plus, Trash2 } from 'lucide-react';
import { supabase } from '../../../lib/supabase';
import type { BlockedDate } from '../../../types/database';
import PageHeader from '../PageHeader';
import { useBusinessToday } from '../../../hooks/useBusinessToday';

export default function BlockedDatesPage() {
  const [list, setList] = useState<BlockedDate[]>([]);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState('');
  const fieldId = useId();
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const today = useBusinessToday();

  const load = () => {
    setLoading(true);
    supabase
      .from('blocked_dates')
      .select('*')
      .order('blocked_date', { ascending: true })
      .then(({ data }) => {
        setList((data as BlockedDate[] | null) ?? []);
        setLoading(false);
      });
  };

  useEffect(load, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!date) return;
    setSubmitting(true);
    setError(null);
    const { error } = await supabase.from('blocked_dates').insert({
      blocked_date: date,
      reason: reason.trim() || null,
    });
    setSubmitting(false);
    if (error) {
      setError(error.message);
      return;
    }
    setDate('');
    setReason('');
    load();
  }

  async function remove(id: string) {
    setList((rows) => rows.filter((r) => r.id !== id));
    await supabase.from('blocked_dates').delete().eq('id', id);
  }

  return (
    <div>
      <PageHeader
        eyebrow="Closures"
        title="Blocked Dates"
        subtitle="Block holidays, private events, or full closures. Blocked dates won't appear in public availability."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={add}
          className="rounded-2xl border border-ink-900/8 bg-cream-50 p-6 shadow-soft lg:col-span-5"
        >
          <div className="text-[10px] uppercase tracking-[0.28em] text-ink-400">
            Block a date
          </div>
          <div className="mt-1 font-display text-2xl text-ink-900">
            Add a closure
          </div>
          <div className="mt-6 space-y-4">
            <div>
              <label htmlFor={`${fieldId}-date`} className="label">Date</label>
              <input
                id={`${fieldId}-date`}
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="field"
                required
                min={today}
              />
            </div>
            <div>
              <label htmlFor={`${fieldId}-reason`} className="label">Reason (optional)</label>
              <input
                id={`${fieldId}-reason`}
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="field"
                placeholder="Private event, holiday, staff training…"
              />
            </div>
          </div>
          {error && (
            <div className="mt-4 rounded-xl border border-burgundy-500/30 bg-burgundy-500/5 px-4 py-3 text-sm text-burgundy-700">
              {error}
            </div>
          )}
          <button
            type="submit"
            disabled={submitting || !date}
            className="btn-primary mt-6 w-full disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            {submitting ? 'Blocking…' : 'Block this date'}
          </button>
        </form>

        <div className="rounded-2xl border border-ink-900/8 bg-cream-50 shadow-soft lg:col-span-7">
          <div className="flex items-baseline justify-between border-b border-ink-900/8 px-6 py-4">
            <div>
              <div className="text-[10px] uppercase tracking-[0.28em] text-ink-400">
                Closed dates
              </div>
              <div className="mt-1 font-display text-2xl text-ink-900">
                Upcoming & past closures
              </div>
            </div>
            <div className="text-xs text-ink-400">
              {list.length} {list.length === 1 ? 'date' : 'dates'}
            </div>
          </div>
          {loading ? (
            <div className="px-6 py-16 text-center text-sm text-ink-400">
              Loading…
            </div>
          ) : list.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gold-100 text-gold-700">
                <CalendarOff className="h-5 w-5" />
              </div>
              <h3 className="mt-5 font-display text-2xl text-ink-900">
                No blocked dates yet
              </h3>
              <p className="mt-2 text-sm text-ink-400">
                The dining room is open for every regular service.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-ink-900/8">
              {list.map((b) => (
                <li
                  key={b.id}
                  className="flex items-center gap-4 px-6 py-4 transition-colors hover:bg-cream-100/40"
                >
                  <div className="flex h-12 w-14 flex-col items-center justify-center rounded-xl bg-ink-900 text-cream-50">
                    <span className="text-[10px] uppercase tracking-[0.24em] text-gold-300">
                      {format(new Date(`${b.blocked_date}T00:00:00`), 'MMM')}
                    </span>
                    <span className="font-display text-xl leading-none">
                      {format(new Date(`${b.blocked_date}T00:00:00`), 'd')}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-medium text-ink-900">
                      {format(new Date(`${b.blocked_date}T00:00:00`), 'EEEE, MMMM d, yyyy')}
                    </div>
                    <div className="text-xs text-ink-400">
                      {b.reason || 'Closed — reason not specified'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(b.id)}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-ink-400 transition-colors hover:bg-burgundy-500/10 hover:text-burgundy-700"
                    aria-label="Remove"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
