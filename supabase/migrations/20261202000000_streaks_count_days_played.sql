-- ═══════════════════════════════════════════════════════════════════
--  Streaks count days PLAYED (win or lose), not days won, so a hard
--  puzzle never breaks a streak. Same columns as before; safe to re-run.
--  "Today" is in America/Los_Angeles, matching siteConfig.timeZone.
-- ═══════════════════════════════════════════════════════════════════
create or replace view public.user_game_stats as
with islands as (
  select user_id, game, puzzle_date,
         puzzle_date - (row_number() over (partition by user_id, game order by puzzle_date))::int as grp
  from public.plays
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
revoke all on public.user_game_stats from anon, authenticated;
grant select on public.user_game_stats to service_role;
