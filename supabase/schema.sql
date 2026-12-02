-- Maison Noir — Supabase schema
-- Run this in the Supabase SQL editor.

-- Needed for the "one reservation per table at a time" rule below.
create extension if not exists btree_gist with schema extensions;

create table restaurant_tables (
  id uuid primary key default gen_random_uuid(),
  table_name text not null,
  capacity integer not null check (capacity > 0),
  area text,
  is_active boolean not null default true,
  created_at timestamp with time zone default now()
);

create table menu_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  price numeric(10,2),
  category text,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  created_at timestamp with time zone default now()
);

create table reservations (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text not null,
  party_size integer not null check (party_size > 0),
  table_id uuid not null references restaurant_tables(id) on delete restrict,
  reservation_date date not null,
  start_time time not null,
  end_time time not null,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'cancelled', 'completed')),
  special_requests text,
  created_at timestamp with time zone default now(),
  constraint reservations_valid_times check (end_time > start_time),
  constraint reservations_valid_lengths check (char_length(full_name) between 1 and 100 and char_length(email) <= 254 and char_length(phone) <= 40 and char_length(coalesce(special_requests, '')) <= 1000),
  constraint reservations_no_overlap exclude using gist (table_id with =, tsrange(reservation_date + start_time, reservation_date + end_time) with &&) where (status in ('pending', 'confirmed'))
);

create table business_hours (
  id uuid primary key default gen_random_uuid(),
  weekday integer not null check (weekday between 0 and 6),
  is_open boolean not null default true,
  start_time time,
  end_time time
);

create table blocked_dates (
  id uuid primary key default gen_random_uuid(),
  blocked_date date not null unique,
  reason text,
  created_at timestamp with time zone default now()
);

create table restaurant_settings (
  id uuid primary key default gen_random_uuid(),
  restaurant_name text not null default 'Noir Table',
  restaurant_email text,
  restaurant_phone text,
  restaurant_address text,
  slot_interval_minutes integer not null default 30,
  booking_notice_hours integer not null default 2,
  default_reservation_duration_minutes integer not null default 90,
  max_party_size integer not null default 8,
  time_zone text not null default 'America/New_York',
  requests_per_customer_per_day integer not null default 5 check (requests_per_customer_per_day between 1 and 50),
  requests_per_hour integer not null default 60 check (requests_per_hour between 1 and 1000),
  created_at timestamp with time zone default now()
);

create table admin_users (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  created_at timestamp with time zone default now()
);

insert into restaurant_tables (table_name, capacity, area)
values
  ('Table 1', 2, 'Main Dining Room'),
  ('Table 2', 2, 'Main Dining Room'),
  ('Table 3', 4, 'Main Dining Room'),
  ('Table 4', 4, 'Main Dining Room'),
  ('Table 5', 6, 'Window Seating'),
  ('Table 6', 8, 'Private Corner');

insert into menu_items (name, description, price, category, is_featured)
values
  ('Truffle Burrata', 'Creamy burrata with truffle oil, herbs, and toasted sourdough.', 18, 'Starters', true),
  ('Seared Salmon', 'Pan-seared salmon with seasonal vegetables and lemon butter sauce.', 32, 'Mains', true),
  ('Ribeye Steak', 'Grilled ribeye with roasted potatoes and house peppercorn sauce.', 42, 'Mains', true),
  ('Mushroom Risotto', 'Creamy arborio rice with wild mushrooms and parmesan.', 26, 'Mains', true),
  ('Chocolate Fondant', 'Warm chocolate fondant with vanilla cream.', 14, 'Desserts', true),
  ('Signature Mocktail', 'Refreshing house mocktail with citrus, mint, and seasonal fruit.', 12, 'Drinks', true);

insert into business_hours (weekday, is_open, start_time, end_time)
values
  (0, true, '12:00', '22:00'),
  (1, true, '12:00', '22:00'),
  (2, true, '12:00', '22:00'),
  (3, true, '12:00', '22:00'),
  (4, true, '12:00', '23:00'),
  (5, true, '12:00', '23:00'),
  (6, true, '12:00', '22:00');

insert into restaurant_settings (
  restaurant_name,
  restaurant_email,
  restaurant_phone,
  restaurant_address,
  slot_interval_minutes,
  booking_notice_hours,
  default_reservation_duration_minutes,
  max_party_size
)
values
  ('Noir Table', 'hello@noirtable.com', '+1 555 789 4560', '88 West Dining Street, New York, NY', 30, 2, 90, 8);

alter table admin_users enable row level security;
alter table restaurant_tables enable row level security;
alter table menu_items enable row level security;
alter table reservations enable row level security;
alter table business_hours enable row level security;
alter table blocked_dates enable row level security;
alter table restaurant_settings enable row level security;

create policy "Anyone can read active restaurant tables"
on restaurant_tables
for select
to anon, authenticated
using (is_active = true);

create policy "Admins can manage restaurant tables"
on restaurant_tables
for all
to authenticated
using (
  exists (
    select 1
    from admin_users
    where admin_users.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from admin_users
    where admin_users.user_id = auth.uid()
  )
);

create policy "Anyone can read active menu items"
on menu_items
for select
to anon, authenticated
using (is_active = true);

create policy "Admins can manage menu items"
on menu_items
for all
to authenticated
using (
  exists (
    select 1
    from admin_users
    where admin_users.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from admin_users
    where admin_users.user_id = auth.uid()
  )
);

create policy "Anyone can create reservations"
on reservations
for insert
to anon, authenticated
with check (true);

create policy "Admins can read reservations"
on reservations
for select
to authenticated
using (
  exists (
    select 1
    from admin_users
    where admin_users.user_id = auth.uid()
  )
);

create policy "Admins can update reservations"
on reservations
for update
to authenticated
using (
  exists (
    select 1
    from admin_users
    where admin_users.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from admin_users
    where admin_users.user_id = auth.uid()
  )
);

create policy "Anyone can read business hours"
on business_hours
for select
to anon, authenticated
using (true);

create policy "Admins can manage business hours"
on business_hours
for all
to authenticated
using (
  exists (
    select 1
    from admin_users
    where admin_users.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from admin_users
    where admin_users.user_id = auth.uid()
  )
);

create policy "Anyone can read blocked dates"
on blocked_dates
for select
to anon, authenticated
using (true);

create policy "Admins can manage blocked dates"
on blocked_dates
for all
to authenticated
using (
  exists (
    select 1
    from admin_users
    where admin_users.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from admin_users
    where admin_users.user_id = auth.uid()
  )
);

create policy "Anyone can read restaurant settings"
on restaurant_settings
for select
to anon, authenticated
using (true);

create policy "Admins can manage restaurant settings"
on restaurant_settings
for all
to authenticated
using (
  exists (
    select 1
    from admin_users
    where admin_users.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from admin_users
    where admin_users.user_id = auth.uid()
  )
);

create policy "Users can read their own admin row"
on admin_users
for select
to authenticated
using (auth.uid() = user_id);

insert into admin_users (user_id) values ('PASTE_YOUR_AUTH_USER_ID_HERE');


-- API access: lets the website use these tables (Supabase is making this opt-in for new tables).
-- Row Level Security above still decides which rows each role can use.
revoke all on table public.restaurant_tables, public.menu_items, public.reservations, public.business_hours, public.blocked_dates, public.restaurant_settings, public.admin_users from anon, authenticated, service_role;
grant select on table public.restaurant_tables, public.menu_items, public.business_hours, public.blocked_dates, public.restaurant_settings to anon, authenticated;
-- Visitors can send booking requests but cannot read any booking (busy times come from get_booked_slots below).
grant insert on table public.reservations to anon;
grant select, insert, update on table public.reservations to authenticated;
grant insert, update, delete on table public.restaurant_tables, public.menu_items, public.business_hours, public.blocked_dates, public.restaurant_settings to authenticated;
grant select on table public.admin_users to authenticated;
grant select, insert, update, delete on table public.restaurant_tables, public.menu_items, public.reservations, public.business_hours, public.blocked_dates, public.restaurant_settings, public.admin_users to service_role;

-- Booking rules: the database checks every booking request and refuses double bookings.
-- Visitors see only busy times (never names, emails or phone numbers) through get_booked_slots.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated, service_role;

-- The business time zone must be a real time zone name, such as America/New_York.
create or replace function private.check_settings()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.time_zone := btrim(new.time_zone);
  if new.time_zone ~ '^(posix/|right/|Factory$)' or not exists (
    select 1 from pg_catalog.pg_timezone_names z where z.name = new.time_zone
  ) then
    raise exception 'Please choose a valid time zone, such as America/New_York.';
  end if;
  return new;
end;
$$;

revoke all on function private.check_settings() from public, anon, authenticated;
create or replace trigger check_settings
before insert or update of time_zone on public.restaurant_settings
for each row execute function private.check_settings();

create or replace function private.check_reservation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  is_admin boolean;
  seats integer;
  settings record;
  local_now timestamp;
begin
  -- The owner (admin dashboard, SQL Editor, Edge Functions) may book outside opening hours.
  is_admin := coalesce(current_setting('role', true), 'none') not in ('anon', 'authenticated')
    or exists (select 1 from public.admin_users u where u.user_id = auth.uid());
  select t.capacity into seats from public.restaurant_tables t where t.id = new.table_id and (t.is_active or is_admin);
  if seats is null then
    raise exception 'This table is not available. Please choose another time.';
  end if;
  if new.party_size > seats then
    raise exception 'This table is too small for your party.';
  end if;
  if not is_admin then
    -- Visitors cannot choose the status, the end time or the creation time.
    new.status := 'pending';
    new.created_at := now();
    new.full_name := btrim(new.full_name);
    new.email := lower(btrim(new.email));
    new.phone := btrim(new.phone);
    new.special_requests := nullif(btrim(new.special_requests), '');
    if char_length(new.full_name) not between 2 and 100 or new.full_name ~ '[<>]|://' then
      raise exception 'Please enter your full name.';
    end if;
    if char_length(new.email) > 254 or new.email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then
      raise exception 'Please enter a valid email address.';
    end if;
    if new.phone !~ '^[0-9+(). -]+$' or char_length(regexp_replace(new.phone, '[^0-9]', '', 'g')) not between 7 and 15 then
      raise exception 'Please enter a valid phone number.';
    end if;
    if char_length(coalesce(new.special_requests, '')) > 1000 then
      raise exception 'Please keep your message under 1000 characters.';
    end if;
    select * into settings from public.restaurant_settings order by created_at limit 1;
    if new.party_size not between 1 and coalesce(settings.max_party_size, 8) then
      raise exception 'For larger parties, please contact the restaurant.';
    end if;
    new.end_time := new.start_time + make_interval(mins => coalesce(settings.default_reservation_duration_minutes, 90));
    -- "Now" is the business's wall clock, never the visitor's.
    begin
      local_now := now() at time zone coalesce(settings.time_zone, 'America/New_York');
    exception when others then
      raise exception 'Online booking is paused: the business time zone setting is not valid.';
    end;
    if new.end_time <= new.start_time then
      raise exception 'This time is outside opening hours.';
    end if;
    if new.reservation_date + new.start_time < local_now + make_interval(hours => coalesce(settings.booking_notice_hours, 0)) then
      raise exception 'This time is too soon to book. Please choose a later time.';
    end if;
    if new.reservation_date > local_now::date + 365 then
      raise exception 'Please choose a date within the next 12 months.';
    end if;
    if exists (select 1 from public.blocked_dates b where b.blocked_date = new.reservation_date) then
      raise exception 'This date is not available. Please choose another date.';
    end if;
    if not exists (
      select 1 from public.business_hours h
      where h.weekday = extract(dow from new.reservation_date)
        and h.is_open and h.start_time is not null and h.end_time is not null
        and new.start_time >= h.start_time and new.end_time <= h.end_time
    ) then
      raise exception 'This time is outside opening hours.';
    end if;
    -- Requests are checked one at a time, so the limits below also hold for requests sent together.
    perform pg_advisory_xact_lock(hashtext('public.reservations'));
    -- Simple abuse limits. Change the two numbers in your restaurant_settings table if your business needs more.
    if (select count(*) from public.reservations x
        where x.status = 'pending' and x.created_at > now() - interval '1 day'
          and (lower(x.email) = new.email
            or regexp_replace(x.phone, '[^0-9]', '', 'g') = regexp_replace(new.phone, '[^0-9]', '', 'g'))
       ) >= coalesce(settings.requests_per_customer_per_day, 5) then
      raise exception 'You already have pending requests. We will contact you soon.';
    end if;
    if (select count(*) from public.reservations x
        where x.status = 'pending' and x.created_at > now() - interval '1 hour'
       ) >= coalesce(settings.requests_per_hour, 60) then
      raise exception 'We are receiving many requests right now. Please try again later.';
    end if;
  end if;
  if new.end_time <= new.start_time then
    raise exception 'The end time must be after the start time.';
  end if;
  -- No double bookings: a table holds one pending or confirmed reservation at a time.
  if new.status in ('pending', 'confirmed') and exists (
    select 1 from public.reservations r
    where r.id <> new.id and r.table_id = new.table_id and r.status in ('pending', 'confirmed')
      and r.reservation_date = new.reservation_date
      and r.start_time < new.end_time and r.end_time > new.start_time
  ) then
    raise exception 'That table was just booked. Please choose another time.' using errcode = '23P01';
  end if;
  return new;
end;
$$;

revoke all on function private.check_reservation() from public, anon, authenticated;
create or replace trigger check_reservation
before insert or update on public.reservations
for each row execute function private.check_reservation();

create or replace function private.booked_slots(p_from date, p_to date)
returns table (table_id uuid, reservation_date date, start_time time, end_time time)
language sql
stable
security definer
set search_path = ''
as $$
  select r.table_id, r.reservation_date, r.start_time, r.end_time
  from public.reservations r
  where r.status in ('pending', 'confirmed')
    and r.reservation_date between greatest(p_from, current_date - 1) and least(p_to, p_from + 62)
  order by 2, 3;
$$;

create or replace function public.get_booked_slots(p_from date, p_to date)
returns table (table_id uuid, reservation_date date, start_time time, end_time time)
language sql
stable
security invoker
set search_path = ''
as $$
  select * from private.booked_slots(p_from, p_to);
$$;

revoke all on function private.booked_slots(date, date) from public;
revoke all on function public.get_booked_slots(date, date) from public;
grant execute on function private.booked_slots(date, date) to anon, authenticated, service_role;
grant execute on function public.get_booked_slots(date, date) to anon, authenticated, service_role;

create index if not exists reservations_date_idx on public.reservations (reservation_date);