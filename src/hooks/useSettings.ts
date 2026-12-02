import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { RestaurantSettings } from '../types/database';

const DEFAULTS: RestaurantSettings = {
  id: '',
  restaurant_name: 'Maison Noir',
  restaurant_email: 'reservations@maisonnoir.com',
  restaurant_phone: '+1 (415) 555-0142',
  restaurant_address: '128 Larkin Street, San Francisco, CA',
  slot_interval_minutes: 30,
  booking_notice_hours: 2,
  default_reservation_duration_minutes: 90,
  max_party_size: 10,
  created_at: new Date().toISOString(),
};

export function useSettings() {
  const [settings, setSettings] = useState<RestaurantSettings>(DEFAULTS);
  // The real settings row (null when there is none: the database then uses its default time zone).
  const [row, setRow] = useState<RestaurantSettings | null>(null);
  const [loading, setLoading] = useState(true);
  // "setup": the table is missing (a new, empty Supabase project); "failed": anything else.
  const [loadError, setLoadError] = useState<'setup' | 'failed' | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let mounted = true;
    setLoadError(null);
    supabase
      .from('restaurant_settings')
      .select('*')
      .order('created_at', { ascending: true })
      .limit(1)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!mounted) return;
        if (error && import.meta.env.PROD) {
          setLoadError(error.code === 'PGRST205' || error.code === '42P01' ? 'setup' : 'failed');
        }
        if (data) setSettings(data as RestaurantSettings);
        setRow((data as RestaurantSettings | null) ?? null);
        setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [reloadKey]);

  const reload = () => setReloadKey((k) => k + 1);

  return { settings, row, loading, loadError, reload, setSettings };
}
