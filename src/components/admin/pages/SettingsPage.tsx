import { useEffect, useId, useState } from 'react';
import { Building2, Mail, MapPin, Phone, Save, Settings2 } from 'lucide-react';
import { supabase } from '../../../lib/supabase';
import type { RestaurantSettings } from '../../../types/database';
import PageHeader from '../PageHeader';
import { DEFAULT_TIME_ZONE, timeZoneOptions } from '../../../lib/businessTime';

const TZ_REMINDER_KEY = 'bookingV1:tzReminderDismissed';

function readTzReminderDismissed(): boolean {
  try {
    return localStorage.getItem(TZ_REMINDER_KEY) === '1';
  } catch {
    return false;
  }
}

const FALLBACK: RestaurantSettings = {
  id: '',
  restaurant_name: 'Maison Noir',
  restaurant_email: '',
  restaurant_phone: '',
  restaurant_address: '',
  slot_interval_minutes: 30,
  booking_notice_hours: 2,
  default_reservation_duration_minutes: 90,
  max_party_size: 10,
  time_zone: DEFAULT_TIME_ZONE,
  created_at: new Date().toISOString(),
};

export default function SettingsPage() {
  const [form, setForm] = useState<RestaurantSettings>(FALLBACK);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  // The time zone stored in the settings row (the reminder follows the saved value, not the select).
  const [savedTimeZone, setSavedTimeZone] = useState<string>(DEFAULT_TIME_ZONE);
  const [tzReminderDismissed, setTzReminderDismissed] = useState(readTzReminderDismissed);
  const fieldId = useId();

  const dismissTzReminder = () => {
    setTzReminderDismissed(true);
    try {
      localStorage.setItem(TZ_REMINDER_KEY, '1');
    } catch {
      // Storage unavailable: the reminder stays hidden for this visit only.
    }
  };

  const load = () => {
    setLoading(true);
    supabase
      .from('restaurant_settings')
      .select('*')
      .order('created_at', { ascending: true })
      .limit(1)
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          setForm(data as RestaurantSettings);
          setSavedTimeZone((data as RestaurantSettings).time_zone || DEFAULT_TIME_ZONE);
        }
        setLoading(false);
      });
  };

  useEffect(load, []);

  function update<K extends keyof RestaurantSettings>(key: K, value: RestaurantSettings[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function save() {
    setSaving(true);
    setError(null);
    const payload = {
      restaurant_name: form.restaurant_name.trim(),
      restaurant_email: (form.restaurant_email ?? '').trim() || null,
      restaurant_phone: (form.restaurant_phone ?? '').trim() || null,
      restaurant_address: (form.restaurant_address ?? '').trim() || null,
      slot_interval_minutes: Number(form.slot_interval_minutes),
      booking_notice_hours: Number(form.booking_notice_hours),
      default_reservation_duration_minutes: Number(
        form.default_reservation_duration_minutes
      ),
      max_party_size: Number(form.max_party_size),
      time_zone: form.time_zone || DEFAULT_TIME_ZONE,
    };
    let err = null;
    if (form.id) {
      const { error } = await supabase
        .from('restaurant_settings')
        .update(payload)
        .eq('id', form.id);
      err = error;
    } else {
      const { data, error } = await supabase
        .from('restaurant_settings')
        .insert(payload)
        .select('*')
        .single();
      err = error;
      if (data) setForm(data as RestaurantSettings);
    }
    setSaving(false);
    if (err) {
      setError(err.message);
      return;
    }
    setSavedTimeZone(payload.time_zone);
    setSavedAt(new Date());
  }

  return (
    <div>
      <PageHeader
        eyebrow="Configuration"
        title="Restaurant Settings"
        subtitle="Edit branding, contact details, and the rules that govern reservation availability."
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-ink-900/8 bg-cream-50 p-6 shadow-soft lg:col-span-7">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink-900 text-cream-50">
              <Building2 className="h-4 w-4" />
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-[0.28em] text-ink-400">
                Brand & contact
              </div>
              <div className="font-display text-2xl text-ink-900">
                Public details
              </div>
            </div>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor={`${fieldId}-name`} className="label">Restaurant name</label>
              <input
                id={`${fieldId}-name`}
                type="text"
                value={form.restaurant_name}
                onChange={(e) => update('restaurant_name', e.target.value)}
                className="field"
              />
            </div>
            <div>
              <label htmlFor={`${fieldId}-email`} className="label">Email</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-300" />
                <input
                  id={`${fieldId}-email`}
                  type="email"
                  value={form.restaurant_email ?? ''}
                  onChange={(e) => update('restaurant_email', e.target.value)}
                  className="field pl-10"
                  placeholder="reservations@maisonnoir.com"
                />
              </div>
            </div>
            <div>
              <label htmlFor={`${fieldId}-phone`} className="label">Phone</label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-300" />
                <input
                  id={`${fieldId}-phone`}
                  type="tel"
                  value={form.restaurant_phone ?? ''}
                  onChange={(e) => update('restaurant_phone', e.target.value)}
                  className="field pl-10"
                  placeholder="+1 (415) 555-0142"
                />
              </div>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor={`${fieldId}-address`} className="label">Address</label>
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-300" />
                <input
                  id={`${fieldId}-address`}
                  type="text"
                  value={form.restaurant_address ?? ''}
                  onChange={(e) => update('restaurant_address', e.target.value)}
                  className="field pl-10"
                  placeholder="128 Larkin Street, San Francisco, CA"
                />
              </div>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor={`${fieldId}-timezone`} className="label">Time Zone</label>
              <select
                id={`${fieldId}-timezone`}
                value={form.time_zone || DEFAULT_TIME_ZONE}
                onChange={(e) => update('time_zone', e.target.value)}
                className="field"
              >
                {timeZoneOptions(form.time_zone || DEFAULT_TIME_ZONE).map((tz) => (
                  <option key={tz} value={tz}>
                    {tz}
                  </option>
                ))}
              </select>
              <div className="mt-1 text-xs text-ink-400">
                Bookings, availability and booking notice use this time zone.
              </div>
              {savedTimeZone === DEFAULT_TIME_ZONE && !tzReminderDismissed && (
                <div className="mt-1 text-xs text-ink-400">
                  Is this your business's time zone? The sample setup uses {DEFAULT_TIME_ZONE}.
                  Choose yours so available times and booking notice are right.{' '}
                  <button
                    type="button"
                    onClick={dismissTzReminder}
                    className="font-medium text-ink-900 underline underline-offset-2"
                  >
                    It's correct
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-ink-900/8 bg-cream-50 p-6 shadow-soft lg:col-span-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink-900 text-cream-50">
              <Settings2 className="h-4 w-4" />
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-[0.28em] text-ink-400">
                Reservation rules
              </div>
              <div className="font-display text-2xl text-ink-900">Availability</div>
            </div>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-4">
            <NumField
              label="Slot interval"
              suffix="min"
              hint="Time between offered slots."
              value={form.slot_interval_minutes}
              onChange={(n) => update('slot_interval_minutes', n)}
              min={15}
              max={120}
            />
            <NumField
              label="Booking notice"
              suffix="hr"
              hint="Minimum lead time."
              value={form.booking_notice_hours}
              onChange={(n) => update('booking_notice_hours', n)}
              min={0}
              max={48}
            />
            <NumField
              label="Reservation duration"
              suffix="min"
              hint="Default table hold."
              value={form.default_reservation_duration_minutes}
              onChange={(n) => update('default_reservation_duration_minutes', n)}
              min={30}
              max={240}
            />
            <NumField
              label="Max party size"
              suffix="guests"
              hint="Public booking cap."
              value={form.max_party_size}
              onChange={(n) => update('max_party_size', n)}
              min={1}
              max={30}
            />
          </div>
        </section>
      </div>

      {error && (
        <div role="alert" className="mt-6 rounded-xl border border-burgundy-500/30 bg-burgundy-500/5 px-4 py-3 text-sm text-burgundy-700">
          {error}
        </div>
      )}
      <div role="status">
        {savedAt && !error && (
          <div className="mt-6 text-xs text-ink-400">
            Saved {savedAt.toLocaleTimeString()}.
          </div>
        )}
      </div>
    </div>
  );
}

function NumField({
  label,
  suffix,
  hint,
  value,
  onChange,
  min,
  max,
}: {
  label: string;
  suffix: string;
  hint: string;
  value: number;
  onChange: (n: number) => void;
  min: number;
  max: number;
}) {
  const id = useId();
  return (
    <div className="rounded-xl border border-ink-900/10 bg-cream-100/40 p-4">
      <label htmlFor={id} className="block text-[10px] uppercase tracking-[0.28em] text-ink-400">
        {label}
      </label>
      <div className="mt-2 flex items-baseline gap-2">
        <input
          id={id}
          type="number"
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-20 bg-transparent font-display text-3xl text-ink-900 focus:outline-none focus:ring-2 focus:ring-gold-200"
        />
        <span className="text-[10px] uppercase tracking-[0.28em] text-ink-400">
          {suffix}
        </span>
      </div>
      <div className="mt-1 text-xs text-ink-400">{hint}</div>
    </div>
  );
}
