import {
  addMinutes,
  format,
  parse,
  setHours,
  setMinutes,
  setSeconds,
  setMilliseconds,
  isBefore,
} from 'date-fns';
import type {
  BlockedDate,
  BookedSlot,
  BusinessHour,
  RestaurantSettings,
  RestaurantTable,
} from '../types/database';

export interface AvailableSlot {
  start: Date;
  end: Date;
  label: string;
  tableId: string;
}

export interface AvailabilityInput {
  date: Date;
  partySize: number;
  settings: RestaurantSettings;
  businessHours: BusinessHour[];
  blockedDates: BlockedDate[];
  tables: RestaurantTable[];
  // Busy tables from get_booked_slots (pending and confirmed only).
  reservations: BookedSlot[];
  now?: Date;
}

const HOUR_MIN_RE = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/;

function combineDateAndTime(date: Date, time: string): Date {
  const m = time.match(HOUR_MIN_RE);
  const hours = m ? Number(m[1]) : 0;
  const minutes = m ? Number(m[2]) : 0;
  const seconds = m && m[3] ? Number(m[3]) : 0;
  let d = setHours(date, hours);
  d = setMinutes(d, minutes);
  d = setSeconds(d, seconds);
  d = setMilliseconds(d, 0);
  return d;
}

function toIsoDate(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function getAvailableSlots(input: AvailabilityInput): AvailableSlot[] {
  const {
    date,
    partySize,
    settings,
    businessHours,
    blockedDates,
    tables,
    reservations,
    now = new Date(),
  } = input;

  if (!partySize || partySize < 1) return [];
  if (partySize > settings.max_party_size) return [];

  const isoDate = toIsoDate(date);
  if (blockedDates.some((b) => b.blocked_date === isoDate)) return [];

  const weekday = date.getDay();
  const hours = businessHours.find((h) => h.weekday === weekday);
  if (!hours || !hours.is_open) return [];

  const interval = Math.max(15, settings.slot_interval_minutes ?? 30);
  const duration = Math.max(15, settings.default_reservation_duration_minutes ?? 90);
  const noticeMs = (settings.booking_notice_hours ?? 0) * 60 * 60 * 1000;
  const earliest = new Date(now.getTime() + noticeMs);

  const openAt = combineDateAndTime(date, hours.start_time);
  const closeAt = combineDateAndTime(date, hours.end_time);

  const eligibleTables = tables
    .filter((t) => t.is_active && t.capacity >= partySize)
    .sort((a, b) => a.capacity - b.capacity);

  if (eligibleTables.length === 0) return [];

  // Busy tables on this date (get_booked_slots never returns cancelled rows)
  const sameDay = reservations.filter((r) => r.reservation_date === isoDate);
  const byTable = new Map<string, { start: Date; end: Date }[]>();
  for (const r of sameDay) {
    if (!r.table_id) continue;
    const arr = byTable.get(r.table_id) ?? [];
    arr.push({
      start: combineDateAndTime(date, r.start_time),
      end: combineDateAndTime(date, r.end_time),
    });
    byTable.set(r.table_id, arr);
  }

  const slots: AvailableSlot[] = [];
  let cursor = openAt;

  while (true) {
    const slotEnd = addMinutes(cursor, duration);
    if (isBefore(closeAt, slotEnd) && +slotEnd !== +closeAt) break;
    if (isBefore(cursor, earliest)) {
      cursor = addMinutes(cursor, interval);
      continue;
    }

    let assigned: string | null = null;
    for (const t of eligibleTables) {
      const existing = byTable.get(t.id) ?? [];
      const overlaps = existing.some(
        (e) => cursor < e.end && slotEnd > e.start
      );
      if (!overlaps) {
        assigned = t.id;
        break;
      }
    }

    if (assigned) {
      slots.push({
        start: cursor,
        end: slotEnd,
        label: format(cursor, 'h:mm a'),
        tableId: assigned,
      });
    }

    cursor = addMinutes(cursor, interval);
    // Safety limit to avoid infinite loops on bad data
    if (slots.length > 200) break;
  }

  return slots;
}

export function timeToHHMMSS(date: Date): string {
  return format(date, 'HH:mm:ss');
}

export function dateToISO(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function parseTime(time: string, base = new Date()): Date {
  return parse(time, time.length === 8 ? 'HH:mm:ss' : 'HH:mm', base);
}
