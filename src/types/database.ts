export type ReservationStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';

export interface RestaurantTable {
  id: string;
  table_name: string;
  capacity: number;
  area: string | null;
  is_active: boolean;
  created_at: string;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string | null;
  price: number;
  category: string | null;
  is_featured: boolean;
  is_active: boolean;
  created_at: string;
}

export interface Reservation {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  party_size: number;
  table_id: string | null;
  reservation_date: string; // YYYY-MM-DD
  start_time: string; // HH:mm:ss
  end_time: string; // HH:mm:ss
  status: ReservationStatus;
  special_requests: string | null;
  created_at: string;
}

export interface BusinessHour {
  id: string;
  weekday: number; // 0 = Sunday ... 6 = Saturday
  is_open: boolean;
  start_time: string; // HH:mm:ss
  end_time: string; // HH:mm:ss
}

export interface BlockedDate {
  id: string;
  blocked_date: string; // YYYY-MM-DD
  reason: string | null;
  created_at: string;
}

export interface RestaurantSettings {
  id: string;
  restaurant_name: string;
  restaurant_email: string | null;
  restaurant_phone: string | null;
  restaurant_address: string | null;
  slot_interval_minutes: number;
  booking_notice_hours: number;
  default_reservation_duration_minutes: number;
  max_party_size: number;
  time_zone?: string;
  created_at: string;
}

// A busy table returned by get_booked_slots (no status, id or guest details).
export interface BookedSlot {
  table_id: string;
  reservation_date: string; // YYYY-MM-DD
  start_time: string; // HH:mm:ss
  end_time: string; // HH:mm:ss
}

export interface AdminUser {
  id: string;
  user_id: string;
  created_at: string;
}
