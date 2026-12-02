import { useEffect, useMemo, useState } from 'react';
import {
  addDays,
  format,
  isSameDay,
  isWeekend,
} from 'date-fns';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Mail,
  MessageSquare,
  Phone,
  Sparkles,
  User,
  Users,
} from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import {
  businessNow,
  businessToday,
  DEFAULT_TIME_ZONE,
  parseDateKey,
  resolveTimeZone,
} from '../../lib/businessTime';
import {
  getAvailableSlots,
  type AvailableSlot,
  dateToISO,
  timeToHHMMSS,
} from '../../lib/availability';
import type {
  BlockedDate,
  BookedSlot,
  BusinessHour,
  Reservation as ReservationRow,
  RestaurantSettings,
  RestaurantTable,
} from '../../types/database';

interface Props {
  settings: RestaurantSettings;
  // The real settings row (null: none, the database uses its default time zone).
  settingsRow: RestaurantSettings | null;
  settingsError: 'setup' | 'failed' | null;
  onRetrySettings: () => void;
}

const SETUP_TITLE = "Online booking isn't set up yet.";
const SETUP_SQL = 'Site owner: run the Full Setup SQL from the guide in the Supabase SQL Editor.';
const UPDATE_TITLE = 'Online booking needs a database update.';
const UPDATE_SQL =
  'Site owner: this database was set up with an earlier version of the guide. Don\'t run the Full Setup SQL again — it can\'t update existing tables. See "Database setup is out of date" in the project README.';
const SETUP_TIME_ZONE = 'Site owner: choose your business time zone in the dashboard Settings.';
const LOAD_FAILED = "We couldn't load the available times. Please try again.";

interface BookingNotice {
  title: string;
  detail?: string;
  retry?: boolean;
}

interface FormState {
  partySize: number;
  date: Date | null;
  slot: AvailableSlot | null;
  fullName: string;
  email: string;
  phone: string;
  specialRequests: string;
}

const INITIAL_FORM: FormState = {
  partySize: 2,
  date: null,
  slot: null,
  fullName: '',
  email: '',
  phone: '',
  specialRequests: '',
};

const STEPS = [
  { id: 1, name: 'Party' },
  { id: 2, name: 'Date & Time' },
  { id: 3, name: 'Details' },
  { id: 4, name: 'Confirm' },
];

const RESERVATION_BG =
  'https://images.unsplash.com/photo-1592861956120-e524fc739696?auto=format&fit=crop&w=1600&q=80';

export default function Reservation({ settings, settingsRow, settingsError, onRetrySettings }: Props) {
  // The restaurant's time zone (null: the settings row has a missing or invalid time_zone).
  const timeZone = resolveTimeZone(settingsRow);
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [success, setSuccess] = useState<ReservationRow | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [hours, setHours] = useState<BusinessHour[]>([]);
  const [blocked, setBlocked] = useState<BlockedDate[]>([]);
  const [tables, setTables] = useState<RestaurantTable[]>([]);
  const [reservations, setReservations] = useState<BookedSlot[]>([]);
  const [busyRefresh, setBusyRefresh] = useState(0);
  // The date whose busy tables are loaded, and why they could not be loaded.
  const [busyDate, setBusyDate] = useState<string | null>(null);
  const [busyError, setBusyError] = useState<'missing' | 'failed' | null>(null);
  const [refError, setRefError] = useState<'setup' | 'failed' | null>(null);
  const [refReload, setRefReload] = useState(0);

  // Load reference data
  useEffect(() => {
    let mounted = true;
    setRefError(null);
    Promise.all([
      supabase.from('business_hours').select('*'),
      supabase.from('blocked_dates').select('*'),
      supabase.from('restaurant_tables').select('*').eq('is_active', true),
    ]).then(([h, b, t]) => {
      if (!mounted) return;
      const errors = [h.error, b.error, t.error];
      if (import.meta.env.PROD && errors.some(Boolean)) {
        // A missing table means a new, empty Supabase project.
        setRefError(
          errors.some((e) => e?.code === 'PGRST205' || e?.code === '42P01') ? 'setup' : 'failed'
        );
        return;
      }
      setHours((h.data as BusinessHour[] | null) ?? []);
      setBlocked((b.data as BlockedDate[] | null) ?? []);
      setTables((t.data as RestaurantTable[] | null) ?? []);
    });
    return () => {
      mounted = false;
    };
  }, [refReload]);

  // Load busy tables for the selected date. Visitors cannot read the
  // reservations table; get_booked_slots returns only table + times.
  useEffect(() => {
    if (!form.date || !isSupabaseConfigured) return;
    const iso = dateToISO(form.date);
    let mounted = true;
    setBusyDate(null);
    setBusyError(null);
    supabase
      .rpc('get_booked_slots', { p_from: iso, p_to: iso })
      .then(({ data, error: rpcError }) => {
        if (!mounted) return;
        if (rpcError) {
          // Never "all tables free": a missing function means older SQL, anything else is a retry.
          setReservations([]);
          setBusyError(
            rpcError.code === 'PGRST202' || rpcError.code === '42883' ? 'missing' : 'failed'
          );
          return;
        }
        setReservations((data as BookedSlot[] | null) ?? []);
        setBusyDate(iso);
      }, () => {
        if (mounted) setBusyError('failed');
      });
    return () => {
      mounted = false;
    };
  }, [form.date, busyRefresh]);

  const upcomingDates = useMemo(() => {
    const today = businessToday(timeZone ?? DEFAULT_TIME_ZONE);
    return Array.from({ length: 21 }).map((_, i) => addDays(today, i));
  }, [timeZone]);

  // Shown instead of the time slots when booking cannot work yet (no time slots in that state).
  const loadFailed =
    settingsError === 'setup' || refError === 'setup'
      ? 'setup'
      : settingsError || refError
      ? 'failed'
      : null;
  const notice: BookingNotice | null = timeZone === null
    ? settingsRow?.time_zone === undefined
      ? { title: UPDATE_TITLE, detail: UPDATE_SQL }
      : { title: SETUP_TITLE, detail: SETUP_TIME_ZONE }
    : busyError === 'missing'
    ? { title: UPDATE_TITLE, detail: UPDATE_SQL }
    : busyError === 'failed'
    ? { title: LOAD_FAILED, retry: true }
    : null;

  const retryLoad = () => {
    if (settingsError) onRetrySettings();
    if (refError) setRefReload((n) => n + 1);
  };

  const busyLoading =
    !!form.date && isSupabaseConfigured && !busyError && busyDate !== dateToISO(form.date);

  const slots = useMemo<AvailableSlot[]>(() => {
    if (!form.date || !timeZone || notice || busyLoading) return [];
    return getAvailableSlots({
      date: form.date,
      partySize: form.partySize,
      settings,
      businessHours: hours,
      blockedDates: blocked,
      tables,
      reservations,
      now: businessNow(timeZone),
    });
  }, [form.date, form.partySize, settings, hours, blocked, tables, reservations, timeZone, notice, busyLoading]);

  const next = () => setStep((s) => Math.min(4, s + 1));
  const back = () => setStep((s) => Math.max(1, s - 1));

  const update = <K extends keyof FormState>(k: K, v: FormState[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const submit = async () => {
    if (!form.slot || !form.date) return;
    setSubmitting(true);
    setError(null);
    const payload = {
      full_name: form.fullName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      party_size: form.partySize,
      table_id: form.slot.tableId,
      reservation_date: dateToISO(form.slot.start),
      start_time: timeToHHMMSS(form.slot.start),
      end_time: timeToHHMMSS(form.slot.end),
      status: 'pending' as const,
      special_requests: form.specialRequests.trim() || null,
    };

    // Insert only: visitors cannot read reservations back (guest details
    // stay private), so the confirmation is built from the form data.
    const { error: err } = await supabase.from('reservations').insert(payload);

    setSubmitting(false);
    if (err) {
      if (err.code === '23P01') {
        // The table was taken a moment ago: refresh busy tables and let the
        // guest pick another time. Their details stay in the form.
        setError(err.message || 'That table was just booked. Please choose another time.');
        update('slot', null);
        setBusyRefresh((n) => n + 1);
        setStep(2);
        return;
      }
      setError(err.message || 'Something went wrong. Please try again.');
      return;
    }
    setSuccess({ ...payload, id: `request-${Date.now()}`, created_at: new Date().toISOString() });
  };

  const restart = () => {
    setForm(INITIAL_FORM);
    setSuccess(null);
    setStep(1);
    setError(null);
  };

  return (
    <section
      id="reserve"
      className="relative overflow-hidden bg-cream-100 py-24 md:py-32"
    >
      <div className="absolute inset-0 opacity-[0.06]">
        <img
          src={RESERVATION_BG}
          alt=""
          aria-hidden
          className="h-full w-full object-cover"
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-cream-100 via-cream-50/95 to-cream-100" />

      <div className="relative mx-auto max-w-6xl px-6 md:px-10">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <div className="eyebrow text-gold-700">
              <span className="h-px w-8 bg-gold-500" />
              Reserve
            </div>
            <h2 className="display mt-6 text-5xl text-ink-900 sm:text-6xl md:text-7xl">
              Book your <span className="italic text-gold-600">table</span>
            </h2>
            <p className="mt-6 max-w-md text-base leading-relaxed text-ink-400 md:text-lg">
              Reservations are released up to 21 days in advance. We hold every
              table for two hours — perfect for a tasting menu and a quiet
              conversation.
            </p>

            <div className="mt-10 space-y-4">
              {STEPS.map((s) => {
                const active = step === s.id;
                const done = step > s.id || !!success;
                return (
                  <div
                    key={s.id}
                    className={`flex items-center gap-4 rounded-2xl border p-4 transition-all ${
                      active
                        ? 'border-ink-900 bg-ink-900 text-cream-50 shadow-card'
                        : done
                        ? 'border-gold-300/60 bg-gold-50/60 text-ink-900'
                        : 'border-ink-900/10 bg-cream-50 text-ink-400'
                    }`}
                  >
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-medium ${
                        active
                          ? 'bg-gold-300 text-ink-950'
                          : done
                          ? 'bg-ink-900 text-cream-50'
                          : 'bg-ink-900/5 text-ink-400'
                      }`}
                    >
                      {done ? <Check className="h-4 w-4" /> : `0${s.id}`}
                    </div>
                    <div>
                      <div className="text-[10px] uppercase tracking-[0.28em] opacity-70">
                        Step {s.id}
                      </div>
                      <div className="font-medium">{s.name}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative lg:col-span-7">
            <div className="absolute -inset-3 rounded-[28px] bg-gradient-to-br from-gold-200/30 via-transparent to-burgundy-500/15 blur-2xl" />
            <div className="relative overflow-hidden rounded-3xl border border-ink-900/8 bg-cream-50 shadow-panel">
              {loadFailed === 'setup' ? (
                <div className="p-6 text-center sm:p-10">
                  <p className="font-medium text-ink-900">{SETUP_TITLE}</p>
                  <p className="mt-1 text-xs text-ink-400">{SETUP_SQL}</p>
                </div>
              ) : loadFailed ? (
                <div className="p-6 text-center sm:p-10">
                  <p className="font-medium text-ink-900">{LOAD_FAILED}</p>
                  <button type="button" onClick={retryLoad} className="btn-ghost mt-5">
                    Try again
                  </button>
                </div>
              ) : success ? (
                <SuccessPanel
                  reservation={success}
                  table={tables.find((t) => t.id === success.table_id)?.table_name ?? null}
                  restaurantName={settings.restaurant_name}
                  onRestart={restart}
                />
              ) : (
                <div className="p-6 sm:p-10">
                  {step === 1 && (
                    <PartyStep
                      partySize={form.partySize}
                      maxPartySize={settings.max_party_size}
                      onChange={(n) => update('partySize', n)}
                    />
                  )}
                  {step === 2 && (
                    <DateTimeStep
                      partySize={form.partySize}
                      selectedDate={form.date}
                      onDateChange={(d) => {
                        update('date', d);
                        update('slot', null);
                      }}
                      upcomingDates={upcomingDates}
                      blocked={blocked}
                      hours={hours}
                      slots={slots}
                      slot={form.slot}
                      onSlotChange={(s) => update('slot', s)}
                      notice={notice}
                      onRetry={() => setBusyRefresh((n) => n + 1)}
                      loading={busyLoading}
                    />
                  )}
                  {step === 3 && (
                    <DetailsStep form={form} onChange={update} />
                  )}
                  {step === 4 && (
                    <ReviewStep
                      form={form}
                      table={tables.find((t) => t.id === form.slot?.tableId)?.table_name ?? null}
                      duration={settings.default_reservation_duration_minutes}
                    />
                  )}

                  {error && (
                    <div role="alert" className="mt-6 rounded-xl border border-burgundy-500/30 bg-burgundy-500/5 px-4 py-3 text-sm text-burgundy-700">
                      {error}
                    </div>
                  )}

                  <div className="mt-10 flex items-center justify-between border-t border-ink-900/8 pt-6">
                    <button
                      type="button"
                      onClick={back}
                      disabled={step === 1}
                      className="btn-ghost disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      Back
                    </button>

                    {step < 4 ? (
                      <button
                        type="button"
                        onClick={next}
                        disabled={
                          (step === 2 && (!form.date || !form.slot)) ||
                          (step === 3 &&
                            (!form.fullName.trim() || !form.email.trim() || !form.phone.trim()))
                        }
                        className="btn-primary disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Continue
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={submit}
                        disabled={submitting || !form.slot}
                        className="btn-gold disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {submitting ? 'Sending request…' : 'Request reservation'}
                        <Sparkles className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function PartyStep({
  partySize,
  maxPartySize,
  onChange,
}: {
  partySize: number;
  maxPartySize: number;
  onChange: (n: number) => void;
}) {
  const sizes = Array.from({ length: maxPartySize }, (_, i) => i + 1);
  return (
    <div>
      <Header
        eyebrow="Step 01 · Party"
        title="How many will be joining you?"
        subtitle="Tables for one through your full table — let us know."
        icon={<Users className="h-5 w-5" />}
      />
      <div className="mt-8 grid grid-cols-3 gap-3 sm:grid-cols-5">
        {sizes.map((n) => {
          const active = partySize === n;
          return (
            <button
              key={n}
              type="button"
              onClick={() => onChange(n)}
              className={`group relative flex aspect-square flex-col items-center justify-center rounded-2xl border text-center transition-all ${
                active
                  ? 'border-ink-900 bg-ink-900 text-cream-50 shadow-card'
                  : 'border-ink-900/10 bg-cream-100/50 text-ink-900 hover:border-ink-900/30 hover:bg-cream-50'
              }`}
            >
              <div className="font-display text-3xl">{n}</div>
              <div className="mt-1 text-[10px] uppercase tracking-[0.24em] opacity-70">
                {n === 1 ? 'Guest' : 'Guests'}
              </div>
            </button>
          );
        })}
      </div>
      <p className="mt-6 text-xs text-ink-400">
        Parties larger than {maxPartySize}? Email us about private dining and chef's counter
        events.
      </p>
    </div>
  );
}

function DateTimeStep({
  partySize,
  selectedDate,
  onDateChange,
  upcomingDates,
  blocked,
  hours,
  slots,
  slot,
  onSlotChange,
  notice,
  onRetry,
  loading,
}: {
  partySize: number;
  selectedDate: Date | null;
  onDateChange: (d: Date) => void;
  upcomingDates: Date[];
  blocked: BlockedDate[];
  hours: BusinessHour[];
  slots: AvailableSlot[];
  slot: AvailableSlot | null;
  onSlotChange: (s: AvailableSlot) => void;
  notice: BookingNotice | null;
  onRetry: () => void;
  loading: boolean;
}) {
  return (
    <div>
      <Header
        eyebrow="Step 02 · Date & Time"
        title="When would you like to dine?"
        subtitle={`Showing availability for a party of ${partySize}.`}
        icon={<Calendar className="h-5 w-5" />}
      />
      <div className="mt-8">
        <div className="text-[10px] uppercase tracking-[0.28em] text-ink-400">
          Choose a date
        </div>
        <div className="mt-3 -mx-2 flex snap-x gap-2 overflow-x-auto px-2 pb-2">
          {upcomingDates.map((d) => {
            const iso = dateToISO(d);
            const isBlocked = blocked.some((b) => b.blocked_date === iso);
            const weekday = d.getDay();
            const open = hours.find((h) => h.weekday === weekday)?.is_open !== false;
            const disabled = isBlocked || !open;
            const active = selectedDate && isSameDay(selectedDate, d);
            return (
              <button
                key={iso}
                type="button"
                onClick={() => !disabled && onDateChange(d)}
                disabled={disabled}
                className={`flex min-w-[70px] shrink-0 snap-start flex-col items-center rounded-2xl border px-3 py-3.5 transition-all ${
                  active
                    ? 'border-ink-900 bg-ink-900 text-cream-50 shadow-card'
                    : disabled
                    ? 'cursor-not-allowed border-ink-900/5 bg-ink-900/5 text-ink-300'
                    : isWeekend(d)
                    ? 'border-gold-300/40 bg-gold-50/50 text-ink-900 hover:border-gold-500'
                    : 'border-ink-900/10 bg-cream-50 text-ink-900 hover:border-ink-900/30'
                }`}
              >
                <span className="text-[10px] uppercase tracking-[0.24em] opacity-70">
                  {format(d, 'EEE')}
                </span>
                <span className="mt-1 font-display text-2xl">{format(d, 'd')}</span>
                <span className="text-[10px] tracking-wide opacity-70">
                  {format(d, 'MMM')}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-8">
        <div className="flex items-baseline justify-between">
          <div className="text-[10px] uppercase tracking-[0.28em] text-ink-400">
            Available times
          </div>
          {selectedDate && (
            <div className="text-xs text-ink-400">
              {format(selectedDate, 'EEEE, MMMM d')}
            </div>
          )}
        </div>
        {notice ? (
          <div className="mt-3 rounded-2xl border border-dashed border-ink-900/15 bg-cream-100/40 px-4 py-10 text-center text-sm text-ink-400">
            <p className="font-medium text-ink-900">{notice.title}</p>
            {notice.detail && <p className="mt-1 text-xs">{notice.detail}</p>}
            {notice.retry && (
              <button type="button" onClick={onRetry} className="btn-ghost mt-4">
                Try again
              </button>
            )}
          </div>
        ) : !selectedDate ? (
          <div className="mt-3 rounded-2xl border border-dashed border-ink-900/15 bg-cream-100/40 px-4 py-10 text-center text-sm text-ink-400">
            Select a date to see available times.
          </div>
        ) : loading ? (
          <div className="mt-3 rounded-2xl border border-dashed border-ink-900/15 bg-cream-100/40 px-4 py-10 text-center text-sm text-ink-400">
            Loading available times…
          </div>
        ) : slots.length === 0 ? (
          <div className="mt-3 rounded-2xl border border-dashed border-ink-900/15 bg-cream-100/40 px-4 py-10 text-center text-sm text-ink-400">
            No availability for this date and party size. Try another evening.
          </div>
        ) : (
          <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
            {slots.map((s) => {
              const active = slot && +slot.start === +s.start && slot.tableId === s.tableId;
              return (
                <button
                  key={`${s.tableId}-${+s.start}`}
                  type="button"
                  onClick={() => onSlotChange(s)}
                  className={`group flex items-center justify-center gap-1.5 rounded-xl border px-3 py-3 text-sm font-medium transition-all ${
                    active
                      ? 'border-ink-900 bg-ink-900 text-cream-50 shadow-card'
                      : 'border-ink-900/10 bg-cream-50 text-ink-900 hover:border-ink-900/40 hover:bg-cream-100'
                  }`}
                >
                  <Clock
                    className={`h-3.5 w-3.5 ${
                      active ? 'text-gold-200' : 'text-ink-300 group-hover:text-ink-400'
                    }`}
                  />
                  {s.label}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function DetailsStep({
  form,
  onChange,
}: {
  form: FormState;
  onChange: <K extends keyof FormState>(k: K, v: FormState[K]) => void;
}) {
  return (
    <div>
      <Header
        eyebrow="Step 03 · Guest details"
        title="Tell us a little about you"
        subtitle="We'll use these details to confirm your request."
        icon={<User className="h-5 w-5" />}
      />
      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="reserve-name" className="label">Full name</label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-300" />
            <input
              id="reserve-name"
              type="text"
              className="field pl-10"
              placeholder="e.g. Avery Brooks"
              value={form.fullName}
              onChange={(e) => onChange('fullName', e.target.value)}
            />
          </div>
        </div>
        <div>
          <label htmlFor="reserve-email" className="label">Email</label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-300" />
            <input
              id="reserve-email"
              type="email"
              className="field pl-10"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => onChange('email', e.target.value)}
            />
          </div>
        </div>
        <div>
          <label htmlFor="reserve-phone" className="label">Phone</label>
          <div className="relative">
            <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-300" />
            <input
              id="reserve-phone"
              type="tel"
              className="field pl-10"
              required
              placeholder="+1 (415) 555-0123"
              value={form.phone}
              onChange={(e) => onChange('phone', e.target.value)}
            />
          </div>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="reserve-requests" className="label">Special requests (optional)</label>
          <div className="relative">
            <MessageSquare className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-ink-300" />
            <textarea
              id="reserve-requests"
              rows={4}
              className="field pl-10"
              placeholder="Allergies, anniversary, seating preferences…"
              value={form.specialRequests}
              onChange={(e) => onChange('specialRequests', e.target.value)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function ReviewStep({
  form,
  table,
  duration,
}: {
  form: FormState;
  table: string | null;
  duration: number;
}) {
  return (
    <div>
      <Header
        eyebrow="Step 04 · Review"
        title="A look at your reservation"
        subtitle="Check the details, then send your reservation request."
        icon={<Sparkles className="h-5 w-5" />}
      />
      <div className="mt-8 overflow-hidden rounded-2xl border border-ink-900/8 bg-cream-100/40">
        <div className="grid grid-cols-2 divide-x divide-ink-900/8 border-b border-ink-900/8">
          <Field
            label="Date"
            value={form.slot ? format(form.slot.start, 'EEE, MMM d, yyyy') : '—'}
          />
          <Field
            label="Time"
            value={form.slot ? format(form.slot.start, 'h:mm a') : '—'}
          />
        </div>
        <div className="grid grid-cols-2 divide-x divide-ink-900/8 border-b border-ink-900/8">
          <Field
            label="Party"
            value={`${form.partySize} ${form.partySize === 1 ? 'guest' : 'guests'}`}
          />
          <Field label="Table" value={table ? table : '—'} />
        </div>
        <div className="grid grid-cols-2 divide-x divide-ink-900/8 border-b border-ink-900/8">
          <Field label="Guest" value={form.fullName || '—'} />
          <Field label="Email" value={form.email || '—'} />
        </div>
        <div className="grid grid-cols-2 divide-x divide-ink-900/8">
          <Field label="Phone" value={form.phone} />
          <Field label="Hold" value={`${duration} minutes`} />
        </div>
        {form.specialRequests && (
          <div className="border-t border-ink-900/8 px-5 py-4">
            <div className="label">Special requests</div>
            <div className="mt-1 text-sm text-ink-700">{form.specialRequests}</div>
          </div>
        )}
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="px-5 py-4">
      <div className="label">{label}</div>
      <div className="mt-0.5 text-sm font-medium text-ink-900">{value}</div>
    </div>
  );
}

function Header({
  eyebrow,
  title,
  subtitle,
  icon,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-ink-900 text-cream-50">
          {icon}
        </div>
        <div className="text-[10px] uppercase tracking-[0.32em] text-ink-400">
          {eyebrow}
        </div>
      </div>
      <h3 className="display mt-5 text-3xl text-ink-900 sm:text-4xl">{title}</h3>
      <p className="mt-2 text-sm text-ink-400">{subtitle}</p>
    </div>
  );
}

function SuccessPanel({
  reservation,
  table,
  restaurantName,
  onRestart,
}: {
  reservation: ReservationRow;
  table: string | null;
  restaurantName: string;
  onRestart: () => void;
}) {
  return (
    <div className="relative bg-ink-950 text-cream-50">
      <div className="pointer-events-none absolute inset-0 opacity-60">
        <div className="absolute -left-10 top-0 h-[300px] w-[300px] rounded-full bg-gold-500/15 blur-3xl" />
        <div className="absolute -bottom-20 right-0 h-[300px] w-[300px] rounded-full bg-burgundy-500/20 blur-3xl" />
      </div>
      <div className="relative p-8 sm:p-12">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-gold-200 to-gold-500 text-ink-950 shadow-glow">
          <Check className="h-7 w-7" />
        </div>
        <div className="mt-6 text-[11px] uppercase tracking-[0.32em] text-gold-200">
          Reservation request received
        </div>
        <h3 className="display mt-3 text-4xl text-cream-50 sm:text-5xl">
          We can't wait to <span className="italic text-gold-200">host you</span>
        </h3>
        <p role="status" className="mt-4 max-w-md text-sm leading-relaxed text-cream-100/70 sm:text-base">
          Your request is pending confirmation. We'll confirm by email at{' '}
          {reservation.email} shortly.
        </p>

        <div className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-cream-50/10 sm:grid-cols-4">
          <Stat label="Guest" value={reservation.full_name} />
          <Stat
            label="Party"
            value={`${reservation.party_size} ${reservation.party_size === 1 ? 'guest' : 'guests'}`}
          />
          <Stat
            label="Date"
            value={format(parseDateKey(reservation.reservation_date), 'MMM d, yyyy')}
          />
          <Stat label="Time" value={formatHHMM(reservation.start_time)} />
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-4 text-xs text-cream-100/60">
          <span>Pending confirmation</span>
          <span className="h-1 w-1 rounded-full bg-cream-100/30" />
          <span>{table ? `Table: ${table}` : 'Table assigned at check-in'}</span>
          <span className="h-1 w-1 rounded-full bg-cream-100/30" />
          <span>{restaurantName}</span>
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          <button type="button" onClick={onRestart} className="btn-gold">
            Make another reservation
          </button>
          <a href="#menu" className="btn-outline-light">
            Browse the menu
          </a>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-ink-900/60 px-4 py-5">
      <div className="text-[10px] uppercase tracking-[0.28em] text-cream-100/60">
        {label}
      </div>
      <div className="mt-1.5 truncate font-display text-xl text-cream-50">
        {value}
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
