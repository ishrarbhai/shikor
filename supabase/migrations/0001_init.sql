-- ============================================================
-- 0001_init.sql — Shikor core schema
-- ============================================================

create extension if not exists "pgcrypto";

-- ============================================================
-- Enums
-- ============================================================
do $$ begin
  create type user_role as enum ('guest', 'host', 'both');
exception when duplicate_object then null; end $$;

do $$ begin
  create type event_category as enum (
    'Farming', 'Automotive', 'Crafting', 'Home & Maintenance',
    'Wellness', 'Culinary', 'Adventure', 'Arts'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type target_group as enum ('Solo', 'Friends', 'Family', 'Couples');
exception when duplicate_object then null; end $$;

do $$ begin
  create type price_mode as enum ('per_person', 'per_group');
exception when duplicate_object then null; end $$;

do $$ begin
  create type event_status as enum ('draft', 'published', 'unpublished');
exception when duplicate_object then null; end $$;

do $$ begin
  create type booking_status as enum ('pending_payment', 'confirmed', 'cancelled', 'completed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type ledger_entry_type as enum ('credit', 'fee', 'refund', 'payout');
exception when duplicate_object then null; end $$;

do $$ begin
  create type payout_status as enum ('pending', 'payout_requested', 'paid', 'reversed');
exception when duplicate_object then null; end $$;

-- ============================================================
-- profiles
-- ============================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  phone text,
  avatar_url text,
  role user_role not null default 'guest',
  onboarded_at timestamptz,
  created_at timestamptz not null default now()
);

-- ============================================================
-- host_profiles
-- ============================================================
create table if not exists public.host_profiles (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null unique references public.profiles(id) on delete cascade,
  bio text,
  payout_bank_name text,
  payout_account_holder text,
  payout_account_masked text,          -- last 4 digits only
  payout_status payout_status not null default 'pending',
  created_at timestamptz not null default now()
);

-- ============================================================
-- events
-- ============================================================
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null references public.host_profiles(id) on delete cascade,
  title text not null,
  description text not null,
  category event_category not null,
  region text not null,                 -- public (e.g. district)
  full_address text not null,           -- private — revealed only after booking
  lat double precision,
  lng double precision,
  target_group target_group not null,
  capacity int not null check (capacity > 0),
  price_cents int not null check (price_cents >= 0),
  price_mode price_mode not null,
  provided_items text[] not null default '{}',
  bring_items text[] not null default '{}',
  status event_status not null default 'draft',
  created_at timestamptz not null default now()
);
create index if not exists events_status_idx on public.events (status);
create index if not exists events_category_idx on public.events (category);
create index if not exists events_region_idx on public.events (region);

-- ============================================================
-- event_media
-- ============================================================
create table if not exists public.event_media (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  storage_path text not null,
  display_order int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists event_media_event_idx on public.event_media (event_id);

-- ============================================================
-- event_availability
-- ============================================================
create table if not exists public.event_availability (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  start_date date not null,
  end_date date not null,
  is_open_range boolean not null default false,
  check (end_date >= start_date)
);
create index if not exists event_availability_event_idx on public.event_availability (event_id);

-- ============================================================
-- bookings
-- ============================================================
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  event_id uuid not null references public.events(id) on delete restrict,
  guest_id uuid not null references public.profiles(id) on delete restrict,
  start_date date not null,
  end_date date not null,
  guests int not null check (guests > 0),
  total_cents int not null check (total_cents >= 0),
  status booking_status not null default 'pending_payment',
  created_at timestamptz not null default now()
);
create index if not exists bookings_guest_idx on public.bookings (guest_id);
create index if not exists bookings_event_idx on public.bookings (event_id);

-- ============================================================
-- conversations + messages
-- ============================================================
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.bookings(id) on delete cascade,
  host_id uuid not null references public.host_profiles(id) on delete cascade,
  guest_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);
create index if not exists messages_conv_idx on public.messages (conversation_id, created_at);

-- ============================================================
-- wallet_ledger
-- ============================================================
create table if not exists public.wallet_ledger (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null references public.host_profiles(id) on delete cascade,
  booking_id uuid references public.bookings(id) on delete set null,
  amount_cents int not null,            -- positive credit, negative debit
  entry_type ledger_entry_type not null,
  payout_status payout_status not null default 'pending',
  memo text,
  created_at timestamptz not null default now()
);
create index if not exists wallet_ledger_host_idx on public.wallet_ledger (host_id, created_at);

-- ============================================================
-- handle_new_user trigger
-- ============================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.email),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- RLS
-- ============================================================
alter table public.profiles enable row level security;
alter table public.host_profiles enable row level security;
alter table public.events enable row level security;
alter table public.event_media enable row level security;
alter table public.event_availability enable row level security;
alter table public.bookings enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.wallet_ledger enable row level security;

-- profiles: self read/write
drop policy if exists profiles_self_read on public.profiles;
create policy profiles_self_read on public.profiles
  for select using (true); -- public display name on event pages is OK

drop policy if exists profiles_self_update on public.profiles;
create policy profiles_self_update on public.profiles
  for update using (auth.uid() = id);

-- host_profiles: self read/write; public read of bio
drop policy if exists host_profiles_public_read on public.host_profiles;
create policy host_profiles_public_read on public.host_profiles
  for select using (true);

drop policy if exists host_profiles_self_write on public.host_profiles;
create policy host_profiles_self_write on public.host_profiles
  for insert with check (auth.uid() = profile_id);

drop policy if exists host_profiles_self_update on public.host_profiles;
create policy host_profiles_self_update on public.host_profiles
  for update using (auth.uid() = profile_id) with check (auth.uid() = profile_id);

-- events: anyone can read published; redact full_address via view
drop policy if exists events_public_read on public.events;
create policy events_public_read on public.events
  for select using (status = 'published');

drop policy if exists events_host_write on public.events;
create policy events_host_write on public.events
  for all using (auth.uid() = (select profile_id from public.host_profiles where id = host_id))
  with check (auth.uid() = (select profile_id from public.host_profiles where id = host_id));

-- event_media: follows event
drop policy if exists event_media_public_read on public.event_media;
create policy event_media_public_read on public.event_media
  for select using (
    exists (select 1 from public.events e where e.id = event_id and e.status = 'published')
  );

drop policy if exists event_media_host_write on public.event_media;
create policy event_media_host_write on public.event_media
  for all using (
    exists (
      select 1 from public.events e
      where e.id = event_id
        and auth.uid() = (select profile_id from public.host_profiles where id = e.host_id)
    )
  );

-- event_availability: public read for published events
drop policy if exists availability_public_read on public.event_availability;
create policy availability_public_read on public.event_availability
  for select using (
    exists (select 1 from public.events e where e.id = event_id and e.status = 'published')
  );

drop policy if exists availability_host_write on public.event_availability;
create policy availability_host_write on public.event_availability
  for all using (
    exists (
      select 1 from public.events e
      where e.id = event_id
        and auth.uid() = (select profile_id from public.host_profiles where id = e.host_id)
    )
  );

-- bookings: guest sees own; host sees bookings against their events
drop policy if exists bookings_guest_read on public.bookings;
create policy bookings_guest_read on public.bookings
  for select using (auth.uid() = guest_id);

drop policy if exists bookings_host_read on public.bookings;
create policy bookings_host_read on public.bookings
  for select using (
    exists (
      select 1 from public.events e
      where e.id = event_id
        and auth.uid() = (select profile_id from public.host_profiles where id = e.host_id)
    )
  );

drop policy if exists bookings_guest_insert on public.bookings;
create policy bookings_guest_insert on public.bookings
  for insert with check (auth.uid() = guest_id);

-- conversations: both participants
drop policy if exists conv_participant_read on public.conversations;
create policy conv_participant_read on public.conversations
  for select using (
    auth.uid() = guest_id
    or auth.uid() = (select profile_id from public.host_profiles where id = host_id)
  );

-- messages: participant only
drop policy if exists messages_participant_read on public.messages;
create policy messages_participant_read on public.messages
  for select using (
    exists (
      select 1 from public.conversations c
      where c.id = conversation_id
        and (
          auth.uid() = c.guest_id
          or auth.uid() = (select profile_id from public.host_profiles where id = c.host_id)
        )
    )
  );

drop policy if exists messages_participant_insert on public.messages;
create policy messages_participant_insert on public.messages
  for insert with check (
    auth.uid() = sender_id
    and exists (
      select 1 from public.conversations c
      where c.id = conversation_id
        and (
          auth.uid() = c.guest_id
          or auth.uid() = (select profile_id from public.host_profiles where id = c.host_id)
        )
    )
  );

-- wallet_ledger: host only
drop policy if exists wallet_host_read on public.wallet_ledger;
create policy wallet_host_read on public.wallet_ledger
  for select using (auth.uid() = (select profile_id from public.host_profiles where id = host_id));

-- ============================================================
-- public_events view (omits full_address, lat/lng)
-- ============================================================
create or replace view public.public_events as
  select
    id, host_id, title, description, category, region,
    target_group, capacity, price_cents, price_mode,
    provided_items, bring_items, status, created_at
  from public.events
  where status = 'published';

grant select on public.public_events to anon, authenticated;
