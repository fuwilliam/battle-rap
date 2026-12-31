# Handoff

Updated 2026-12-31. Current state only: replace what is out of date, don't append.

## State

- Live at https://battle-rap.vercel.app.
- The daily refresh was disabled by GitHub on 2026-09-27 (60 days without repo
  activity). It was re-enabled on 2026-12-31 and a manual run passed.
- The upkeep PR (branch `chore/upkeep-and-mobile`) brought Next.js 16.5.3, the
  phone layout, tap-to-play previews, frontend CI and the heartbeat job.

- Votes need a token the server signed when it served the matchup or bracket
  (`frontend/lib/voteToken.ts`), and each one counts once. The rate limit
  (`frontend/lib/rateLimit.ts`) is per server instance; a Vercel Firewall rule
  would make it global.

## Check first

- [ ] The scheduled refresh is running: `gh run list --workflow refresh-rappers.yml`
- [ ] The heartbeat has landed a PR once `main` has been quiet for 30 days. Its
      commit-and-merge path has never run for real. If `main` ever requires
      approvals or status checks, the job will fail and needs rethinking.
- [ ] Previews play, stop and mute on a real iPhone (only tested in headless Chrome).

## Next, in this order

- [ ] **Speed up matchups** (about 1-2s each, homepage 4.8s on a first hit).
      `pairTracks` in `frontend/lib/data.ts` scrapes up to 12 Spotify pages with
      only an in-memory cache. Save track metadata in a table, and cache the
      eligible-artist pool.
- [ ] **Replace the Power BI embed** on `/visualize` with an Elo-over-time chart
      from `mart.elo_daily`.
- [ ] **Add tests** for `frontend/lib/bracket.ts` and the bracket reducer. CI only
      lints and builds.

## Small cleanups

- [ ] `frontend/README.md` still describes Supabase.
- [ ] The main README tells you to copy `frontend/.env.example`, which doesn't exist.
- [ ] `BracketArena` passes about 10 parallel A/B fields; two objects would do.
- [ ] About 35 old remote branches. Check each is merged before deleting.

## Leave alone for now

- Neon (`docs/NEON_OLTP.md`): not needed at this traffic.
- DuckDB 2 and TypeScript 7: major upgrades, do each in its own PR.
