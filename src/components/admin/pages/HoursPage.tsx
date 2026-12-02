import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { supabase } from '../../../lib/supabase';
import type { BusinessHour } from '../../../types/database';
import PageHeader from '../PageHeader';

const WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

interface Row {
  weekday: number;
  is_open: boolean;
  start_time: string;
  end_time: string;
  id?: string;
}

function ensureSeven(rows: BusinessHour[]): Row[] {
  const out: Row[] = [];
  for (let w = 0; w < 7; w++) {
    const found = rows.find((r) => r.weekday === w);
    out.push(
      found
        ? {
            weekday: w,
            is_open: found.is_open,
            start_time: found.start_time.slice(0, 5),
            end_time: found.end_time.slice(0, 5),
            id: found.id,
          }
        : {
            weekday: w,
            is_open: w !== 1, // closed Mondays by default
            start_time: '17:00',
            end_time: '23:00',
          }
    );
  }
  return out;
}

export default function HoursPage() {
  const [rows, setRows] = useState<Row[]>(() => ensureSeven([]));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    supabase
      .from('business_hours')
      .select('*')
      .order('weekday', { ascending: true })
      .then(({ data }) => {
        setRows(ensureSeven((data as BusinessHour[] | null) ?? []));
        setLoading(false);
      });
  };

  useEffect(load, []);

  function update(weekday: number, patch: Partial<Row>) {
    setRows((rs) => rs.map((r) => (r.weekday === weekday ? { ...r, ...patch } : r)));
  }

  async function save() {
    setSaving(true);
    setError(null);
    const errors: string[] = [];
    for (const r of rows) {
      const payload = {
        weekday: r.weekday,
        is_open: r.is_open,
        start_time: `${r.start_time}:00`,
        end_time: `${r.end_time}:00`,
      };
      if (r.id) {
        const { error } = await supabase
          .from('business_hours')
          .update(payload)
          .eq('id', r.id);
        if (error) errors.push(error.message);
      } else {
        const { error } = await supabase.from('business_hours').insert(payload);
        if (error) errors.push(error.message);
      }
    }
    setSaving(false);
    if (errors.length) {
      setError(errors[0]);
    } else {
      setSavedAt(new Date());
      load();
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Operations"
        title="Business Hours"
        subtitle="Edit nightly service hours. Changes affect public reservation availability."
        actions={
          <button
            type="button"
            onClick={save}
            disabled={saving || loading}
            className="btn-primary disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        }
      />

      <div className="overflow-hidden rounded-2xl border border-ink-900/8 bg-cream-50 shadow-soft">
        <div className="grid grid-cols-12 border-b border-ink-900/8 bg-cream-100/50 px-6 py-3 text-[10px] uppercase tracking-[0.24em] text-ink-400">
          <div className="col-span-3">Day</div>
          <div className="col-span-2">Status</div>
          <div className="col-span-3">Opens</div>
          <div className="col-span-3">Closes</div>
          <div className="col-span-1 text-right">Hours</div>
        </div>

        <ul className="divide-y divide-ink-900/8">
          {rows.map((r) => {
            const open = r.is_open;
            const startMin = toMin(r.start_time);
            const endMin = toMin(r.end_time);
            const span = Math.max(0, (endMin - startMin) / 60);
            return (
              <li
                key={r.weekday}
                className={`grid grid-cols-12 items-center gap-3 px-6 py-4 ${
                  open ? '' : 'bg-cream-100/40'
                }`}
              >
                <div className="col-span-3">
                  <div className="font-medium text-ink-900">
                    {WEEKDAYS[r.weekday]}
                  </div>
                  <div className="text-xs text-ink-400">
                    {open ? 'Open for service' : 'Dining room closed'}
                  </div>
                </div>
                <div className="col-span-2">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={open}
                    aria-label={`Open on ${WEEKDAYS[r.weekday]}`}
                    onClick={() => update(r.weekday, { is_open: !open })}
                    className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                      open
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-burgundy-500/10 text-burgundy-700'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        open ? 'bg-emerald-500' : 'bg-burgundy-500'
                      }`}
                    />
                    {open ? 'Open' : 'Closed'}
                  </button>
                </div>
                <div className="col-span-3">
                  <input
                    type="time"
                    aria-label={`${WEEKDAYS[r.weekday]} opens`}
                    value={r.start_time}
                    disabled={!open}
                    onChange={(e) => update(r.weekday, { start_time: e.target.value })}
                    className="field disabled:opacity-50"
                  />
                </div>
                <div className="col-span-3">
                  <input
                    type="time"
                    aria-label={`${WEEKDAYS[r.weekday]} closes`}
                    value={r.end_time}
                    disabled={!open}
                    onChange={(e) => update(r.weekday, { end_time: e.target.value })}
                    className="field disabled:opacity-50"
                  />
                </div>
                <div className="col-span-1 text-right text-sm text-ink-500">
                  {open ? `${span.toFixed(1)}h` : '—'}
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {error && (
        <div className="mt-6 rounded-xl border border-burgundy-500/30 bg-burgundy-500/5 px-4 py-3 text-sm text-burgundy-700">
          {error}
        </div>
      )}
      {savedAt && !error && (
        <div className="mt-6 text-xs text-ink-400">
          Saved {savedAt.toLocaleTimeString()}.
        </div>
      )}
    </div>
  );
}

function toMin(t: string) {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}
