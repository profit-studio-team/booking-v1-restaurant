import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { businessToday, dateKey, resolveTimeZone } from '../lib/businessTime';

/**
 * Today's date key (YYYY-MM-DD) on the restaurant's clock, from
 * restaurant_settings.time_zone. Falls back to the device date only while the
 * setting loads or when it cannot be read or is not valid.
 */
export function useBusinessToday(): string {
  const [timeZone, setTimeZone] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    supabase
      .from('restaurant_settings')
      .select('time_zone')
      .order('created_at', { ascending: true })
      .limit(1)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!mounted || error) return;
        setTimeZone(resolveTimeZone(data as { time_zone?: string | null } | null));
      });
    return () => {
      mounted = false;
    };
  }, []);

  return dateKey(timeZone ? businessToday(timeZone) : new Date());
}
