-- ============================================================
-- 0002_wallet_functions.sql — booking + wallet ledger
-- ============================================================

-- Helper: compute platform fee percentage from env var (default 10%).
create or replace function public.platform_fee_pct()
returns int
language sql
stable
as $$
  select coalesce(
    nullif(current_setting('app.platform_fee_pct', true), '')::int,
    10
  );
$$;

-- Creates a booking and corresponding ledger entries atomically.
-- Returns the booking reference.
create or replace function public.create_booking_with_ledger(
  p_event_id uuid,
  p_guest_id uuid,
  p_start_date date,
  p_end_date date,
  p_guests int
)
returns table(reference text, booking_id uuid)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_event record;
  v_total int;
  v_fee int;
  v_host_id uuid;
  v_booking_id uuid;
  v_reference text;
  v_chars text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_i int;
  v_capacity_check int;
begin
  select * into v_event from public.events where id = p_event_id and status = 'published';
  if not found then
    raise exception 'event_not_available';
  end if;

  if p_guests > v_event.capacity then
    raise exception 'exceeds_capacity';
  end if;

  -- Check availability window
  select count(*) into v_capacity_check
  from public.event_availability a
  where a.event_id = p_event_id
    and a.is_open_range
    and a.start_date <= p_start_date
    and a.end_date >= p_end_date;

  if v_capacity_check = 0 then
    -- try specific date
    select count(*) into v_capacity_check
    from public.event_availability a
    where a.event_id = p_event_id
      and not a.is_open_range
      and a.start_date = p_start_date;
    if v_capacity_check = 0 then
      raise exception 'date_not_available';
    end if;
  end if;

  v_host_id := v_event.host_id;

  if v_event.price_mode = 'per_person' then
    v_total := v_event.price_cents * p_guests;
  else
    v_total := v_event.price_cents;
  end if;

  v_fee := (v_total * public.platform_fee_pct()) / 100;

  -- Generate booking reference
  v_reference := 'SHK-';
  for v_i in 1..6 loop
    v_reference := v_reference || substr(v_chars, 1 + (random() * 31)::int, 1);
  end loop;

  insert into public.bookings (reference, event_id, guest_id, start_date, end_date, guests, total_cents, status)
  values (v_reference, p_event_id, p_guest_id, p_start_date, p_end_date, p_guests, v_total, 'confirmed')
  returning id into v_booking_id;

  -- Open a conversation
  insert into public.conversations (booking_id, host_id, guest_id)
  values (v_booking_id, v_host_id, p_guest_id);

  -- Ledger entries
  insert into public.wallet_ledger (host_id, booking_id, amount_cents, entry_type, payout_status, memo)
  values
    (v_host_id, v_booking_id, v_total - v_fee, 'credit', 'pending', 'Booking ' || v_reference),
    (v_host_id, v_booking_id, -v_fee,        'fee',    'pending', 'Platform fee ' || v_reference);

  return query select v_reference, v_booking_id;
end;
$$;

revoke all on function public.create_booking_with_ledger(uuid, uuid, date, date, int) from public;
grant execute on function public.create_booking_with_ledger(uuid, uuid, date, date, int) to authenticated;

-- Request a payout: marks pending credits as payout_requested.
create or replace function public.request_payout(p_host_id uuid)
returns int
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count int;
begin
  if auth.uid() is null or auth.uid() != (select profile_id from public.host_profiles where id = p_host_id) then
    raise exception 'not_authorized';
  end if;

  update public.wallet_ledger
  set payout_status = 'payout_requested'
  where host_id = p_host_id and payout_status = 'pending' and entry_type = 'credit';

  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

revoke all on function public.request_payout(uuid) from public;
grant execute on function public.request_payout(uuid) to authenticated;

-- Storage bucket for event media
insert into storage.buckets (id, name, public)
values ('event-media', 'event-media', true)
on conflict (id) do nothing;

drop policy if exists "event_media_read" on storage.objects;
create policy "event_media_read" on storage.objects
  for select using (bucket_id = 'event-media');

drop policy if exists "event_media_write" on storage.objects;
create policy "event_media_write" on storage.objects
  for insert with check (
    bucket_id = 'event-media'
    and auth.uid() is not null
  );
