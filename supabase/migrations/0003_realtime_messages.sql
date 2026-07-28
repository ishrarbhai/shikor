-- ============================================================
-- 0003_realtime_messages.sql — enable Realtime for messages
-- ============================================================
-- Supabase defaults to an empty `supabase_realtime` publication. The
-- MessageThread in apps/web/app/messages/[id]/MessageThread.tsx subscribes
-- to `postgres_changes` on public.messages, so the table must be added to
-- the publication for live inserts to fire.

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'messages'
  ) then
    alter publication supabase_realtime add table public.messages;
  end if;
end $$;

-- Realtime requires the row to satisfy the publication's replica identity.
-- Default is 'default' which is fine for non-PK updates; explicit DEFAULT
-- keeps the intent clear and is idempotent for existing tables.
alter table public.messages replica identity default;
