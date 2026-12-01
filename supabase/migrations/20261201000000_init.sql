-- ═══════════════════════════════════════════════════════════════════
--  Daily Deal — initial schema
--  Run once in Supabase → SQL Editor (or `supabase db push`).
--  Safe model:
--    • Content + daily puzzle pins: NO client access at all (answers stay server-side).
--    • plays: users can READ their own rows; rows are WRITTEN only by the
--      server (service role) after it re-scores the guesses, so nobody can
--      post a fake score. UNIQUE(user_id, game, puzzle_date) = one result/day.
--    • profiles: public read, owner-only update.
--    • leagues: members-only read; join via invite code RPC.
-- ═══════════════════════════════════════════════════════════════════

-- ─── profiles ────────────────────────────────────────────────────────
create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  username     text not null unique check (username ~ '^[a-z0-9_]{3,20}$'),
  display_name text check (char_length(display_name) <= 40),
  avatar_url   text check (char_length(avatar_url) <= 500),
  created_at   timestamptz not null default now()
);
alter table public.profiles enable row level security;

create policy "Profiles are public"
  on public.profiles for select using (true);
create policy "Users update their own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
-- Inserts happen only through the trigger below.

-- Create a profile for every new auth user. Username comes from the Google
-- name when available (never from the email address, which would leak it).
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  base text;
  candidate text;
begin
  base := lower(regexp_replace(coalesce(new.raw_user_meta_data ->> 'name', new.raw_user_meta_data ->> 'full_name', ''), '[^a-zA-Z0-9]+', '', 'g'));
  base := left(base, 14);
  if char_length(base) < 3 then base := 'player'; end if;
  candidate := base;
  while exists (select 1 from public.profiles where username = candidate) loop
    candidate := base || floor(random() * 90000 + 10000)::int::text;
  end loop;
  insert into public.profiles (id, username, display_name, avatar_url)
  values (
    new.id,
    candidate,
    left(new.raw_user_meta_data ->> 'full_name', 40),
    left(coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture'), 500)
  );
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ─── plays ───────────────────────────────────────────────────────────
create table public.plays (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references public.profiles (id) on delete cascade,
  game        text not null check (game ~ '^[a-z0-9-]{1,40}$'),
  puzzle_date date not null,
  guesses     jsonb not null,
  solved      boolean not null,
  score       int not null check (score >= 0),
  guess_count int not null check (guess_count >= 0),
  bucket      text not null,          -- guess-distribution label, e.g. '3' or 'X'
  created_at  timestamptz not null default now(),
  constraint plays_one_per_day unique (user_id, game, puzzle_date)
);
create index plays_game_date_idx on public.plays (game, puzzle_date, score desc, created_at);
create index plays_user_idx on public.plays (user_id, game, puzzle_date);
alter table public.plays enable row level security;

create policy "Users read their own plays"
  on public.plays for select to authenticated using ((select auth.uid()) = user_id);
-- Deliberately NO insert/update/delete policy: the API route writes plays
-- with the service role after verifying the guesses server-side.
-- (If you ever want direct client inserts instead, this is the policy —
--  but then clients could submit any score:)
-- create policy "Users insert their own plays" on public.plays for insert
--   to authenticated with check ((select auth.uid()) = user_id);

-- ─── content (listings / quotes / startups / future games) ───────────
create table public.content_items (
  game       text not null,
  id         text not null,
  data       jsonb not null,
  active     boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (game, id)
);
alter table public.content_items enable row level security;
-- No policies → only the service role (server) can read/write. Answers never reach the browser.

-- Which item(s) each game used on each day. Pinned on first request so
-- editing content never changes a puzzle that has already been served.
create table public.daily_puzzles (
  game        text not null,
  puzzle_date date not null,
  content_ids text[] not null,
  created_at  timestamptz not null default now(),
  primary key (game, puzzle_date)
);
alter table public.daily_puzzles enable row level security;

-- ─── per-user, per-game stats (used by leaderboards & profiles) ──────
-- Streak = consecutive days solved. "Today" is in America/Los_Angeles —
-- change it here too if you change siteConfig.timeZone.
create or replace view public.user_game_stats as
with islands as (
  select user_id, game, puzzle_date,
         puzzle_date - (row_number() over (partition by user_id, game order by puzzle_date))::int as grp
  from public.plays
  where solved
),
runs as (
  select user_id, game, count(*)::int as len, max(puzzle_date) as run_end
  from islands group by user_id, game, grp
),
agg as (
  select user_id, game,
         count(*)::int as played,
         count(*) filter (where solved)::int as wins,
         max(puzzle_date) as last_played
  from public.plays group by user_id, game
)
select a.user_id, a.game, a.played, a.wins,
       round(100.0 * a.wins / nullif(a.played, 0), 1) as win_pct,
       coalesce((select max(r.len) from runs r where r.user_id = a.user_id and r.game = a.game), 0) as max_streak,
       coalesce((
         select r.len from runs r
         where r.user_id = a.user_id and r.game = a.game
           and r.run_end = a.last_played
           and r.run_end >= (now() at time zone 'America/Los_Angeles')::date - 1
       ), 0) as current_streak,
       a.last_played
from agg a;
-- Views run with the owner's rights; keep this server-only.
revoke all on public.user_game_stats from anon, authenticated;

-- ─── friend leagues ─────────────────────────────────────────────────
create table public.leagues (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 2 and 40),
  owner_id    uuid not null references public.profiles (id) on delete cascade,
  invite_code text not null unique default substr(replace(gen_random_uuid()::text, '-', ''), 1, 10),
  created_at  timestamptz not null default now()
);
create table public.league_members (
  league_id uuid not null references public.leagues (id) on delete cascade,
  user_id   uuid not null references public.profiles (id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (league_id, user_id)
);
create index league_members_user_idx on public.league_members (user_id);
alter table public.leagues enable row level security;
alter table public.league_members enable row level security;

-- Helper avoids recursive RLS between leagues and league_members.
create or replace function public.is_league_member(p_league uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.league_members m where m.league_id = p_league and m.user_id = (select auth.uid()));
$$;

create policy "Members see their leagues"
  on public.leagues for select to authenticated using (public.is_league_member(id));
create policy "Users create leagues they own"
  on public.leagues for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy "Owners rename leagues"
  on public.leagues for update to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "Owners delete leagues"
  on public.leagues for delete to authenticated using ((select auth.uid()) = owner_id);

create policy "Members see fellow members"
  on public.league_members for select to authenticated using (public.is_league_member(league_id));
create policy "Members leave, owners remove"
  on public.league_members for delete to authenticated using (
    (select auth.uid()) = user_id
    or exists (select 1 from public.leagues l where l.id = league_id and l.owner_id = (select auth.uid()))
  );
-- Joining only via join_league() below (needs the invite code).

-- Owner is automatically a member.
create or replace function public.add_league_owner()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.league_members (league_id, user_id) values (new.id, new.owner_id) on conflict do nothing;
  return new;
end $$;
create trigger on_league_created after insert on public.leagues
  for each row execute function public.add_league_owner();

-- Join a league with its invite code. Returns the league id.
create or replace function public.join_league(p_code text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_league uuid;
  v_count int;
begin
  if (select auth.uid()) is null then raise exception 'not signed in'; end if;
  select id into v_league from public.leagues where invite_code = p_code;
  if v_league is null then raise exception 'invalid invite code'; end if;
  select count(*) into v_count from public.league_members where league_id = v_league;
  if v_count >= 200 then raise exception 'league is full'; end if;
  insert into public.league_members (league_id, user_id) values (v_league, (select auth.uid())) on conflict do nothing;
  return v_league;
end $$;
revoke execute on function public.join_league(text) from anon, public;
grant execute on function public.join_league(text) to authenticated;
-- Cap leagues per owner to stop spam.
create or replace function public.limit_leagues()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.leagues where owner_id = new.owner_id) >= 20 then
    raise exception 'you can own at most 20 leagues';
  end if;
  return new;
end $$;
create trigger before_league_insert before insert on public.leagues
  for each row execute function public.limit_leagues();
