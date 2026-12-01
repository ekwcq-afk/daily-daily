-- ═══════════════════════════════════════════════════════════════════
--  Table privileges. Newer Supabase projects no longer grant access to
--  tables created in SQL automatically, which shows up as
--  "permission denied for table …" (42501). Row-level security from the
--  init migration still decides which rows each role can see.
--  Safe to run more than once.
-- ═══════════════════════════════════════════════════════════════════
grant usage on schema public to anon, authenticated, service_role;

-- Server (service role): full access; it bypasses RLS by design.
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;

-- Browser roles: only what the RLS policies are written for.
grant select on public.profiles to anon, authenticated;
grant update on public.profiles to authenticated;
grant select on public.plays to authenticated;
grant select, insert, update, delete on public.leagues to authenticated;
grant select, delete on public.league_members to authenticated;
grant execute on function public.join_league(text) to authenticated;
