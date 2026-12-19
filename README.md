# Morning Glory ☕

Wordle-style daily games under one brand, with accounts, leaderboards and friend leagues.

| Game | Path | What you do |
|---|---|---|
| 🎤 **Who Said It** | `/who-said-it` | 5 quotes a day: real CEO or AI made it up? |
| ⏱️ **On the Dot** | `/ten` | Stop a hidden timer on a daily target of 4–10 whole seconds, 3 tries, shares as "+0.07s" |
| 🎨 **Shade** | `/shade` | A color flashes for 2 seconds; rebuild it with sliders, scored by % match |
| ⚖️ **Balance** | `/balance` | Tap where a hanging sculpture balances; it tips toward the heavy side, 3 tries (sculpture generated from the date) |
| 📏 **Size Up** | `/size-up` | Three shapes flash for 2 seconds each; redraw them at the same size, scored by average % match |
| 🎯 **Blind Catch** | `/blind-catch` | A ball rolls behind a wall; tap when it reaches the flag; 3 rolls, scored in ms |
| ✛ **Dead Center** | `/dead-center` | Tap the exact center (centroid) of 3 odd shapes |
| 🟢 **Sweet Spot** | `/sweet-spot` | Stop a needle in a shrinking zone; best of 3 runs (server replays tap times) |
| 🎂 **How Old?** | `/how-old` | Guess a famous person's age from a recent openly licensed photo; 133 reviewed people in `data/howold.json` |
| 🫙 **How Many?** | `/how-many` | Guess how many candies/gumballs/balloons/coins/stars are in a server-drawn picture (exact count by construction), 3 tries |

**Stack:** Next.js 15 (App Router) + TypeScript + Tailwind v4 + Supabase (Auth + Postgres), deployed on Vercel.

- **Answers never reach the browser.** The client sends its guesses to `/api/puzzle/<game>`. The server checks them and sends back only what the player may see so far. The answer is included only once the round is over.
- **Scores can't be faked.** Finished games go to `/api/plays`, which re-scores the guesses on the server. The database allows one result per user per game per day (`UNIQUE` constraint).
- **Guests can play.** Without an account, progress and stats stay in localStorage. On sign-up, that history is merged into the account and re-verified the same way.
- **New puzzle at midnight America/Los_Angeles.** The first request of a day pins that day's content in `daily_puzzles`, so later edits never change a puzzle that's already live.
- **Admin page** at `/admin` (only for `ADMIN_EMAIL`) to add and edit listings, quotes and startups.
- **Works without Supabase.** With no keys set, the games run from `/data/*.json` and the account features show a "not set up yet" notice. That keeps local development simple.

---

## 1. Run it locally (2 minutes)

```bash
npm install
cp .env.example .env.local     # optional at first — the games work without any keys
npm run dev                    # http://localhost:3000
```

Other scripts:

```bash
npm run build          # production build (also type-checks)
npm run typecheck
npm run validate-data  # sanity-check /data/*.json
```

---

## 2. Project layout

```
site.config.ts              ← brand name, URL, launch date, time zone, AdSense ids (rename here)
data/                       ← seed content (listings.json, quotes.json, startups.json)
supabase/migrations/        ← the SQL schema (run once in Supabase)
public/placeholders/        ← placeholder listing images (replace!)
src/
  app/
    [game]/page.tsx         ← one dynamic route serves every game
    api/puzzle/[slug]/      ← evaluates guesses server-side
    api/plays/              ← saves verified results (and merges guest history)
    admin/                  ← content editor (ADMIN_EMAIL only)
    leaderboard/ leagues/ join/[code]/ profile/ u/[username]/ login/ auth/ privacy/
  games/
    registry.ts             ← client-safe list of games (order = home page order)
    server-registry.ts      ← server-only game logic
    pricele/ who-said-it/ unicorn/
      meta.ts               ← name, emoji, colors, how-to-play (client-safe, no answers)
      types.ts              ← content + view types
      server.ts             ← answers, guess checking, scoring, admin form fields
      Game.tsx              ← the UI (reads server view via useGame())
  components/               ← GameShell, Header, StatsModal, AdSlot, ShareButton, …
  lib/                      ← dates/time zone, puzzle pinning, leaderboards, Supabase clients
```

---

## 3. Set up Supabase (free tier)

### 3a. Create the project
1. Go to <https://supabase.com> → **New project**. Pick a region near your players (e.g. *West US* for a Pacific-time game). Save the database password somewhere safe.
2. When it's ready, open **SQL Editor → New query**. Paste the whole of `supabase/migrations/20261201000000_init.sql` and click **Run**. You should see "Success. No rows returned". Then do the same with `supabase/migrations/20261201000100_grants.sql` (newer Supabase projects need it, or the site gets "permission denied").
   - (If you use the Supabase CLI instead: `supabase link` then `supabase db push`.)
3. Open **Project Settings → API Keys** (older dashboards call it **API**) and copy these into `.env.local`:
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon` / **publishable** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` / **secret** key → `SUPABASE_SERVICE_ROLE_KEY` ⚠️ server-only, never commit it, never prefix it with `NEXT_PUBLIC_`
4. Set `ADMIN_EMAIL` to the email you'll sign in with.

### 3b. Auth URLs
**Authentication → URL Configuration**
- **Site URL:** your production URL, e.g. `https://morning-glory.io` (for now `http://localhost:3000` is fine)
- **Redirect URLs:** add all of these:
  - `http://localhost:3000/**`
  - `https://morning-glory.io/**` (your Vercel URL)
  - `https://*-<your-vercel-team>.vercel.app/**` (so preview deployments can sign in)

### 3c. Magic-link email
**Authentication → Emails → Templates.** In both **Magic Link** and **Confirm signup**, change the link to:

```html
<p>Your Morning Glory sign-in code:</p>
<p style="font-size:28px;font-weight:600;letter-spacing:6px">{{ .Token }}</p>
<p>Type it on the sign-in page, or <a href="{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=email">tap here to sign in</a>.</p>
```

The code signs the player in in the same browser they started from. That matters on phones, where a
tapped link often opens inside the mail app's own browser, so the player seems signed out back in
Safari/Chrome. The link still works too, even on another device.

> ⚠️ **Email delivery on the free tier:** Supabase's built-in email server only sends to your own team's addresses and is heavily rate-limited, so it's for testing only. Before launch, set up custom SMTP under **Authentication → Emails → SMTP Settings**. [Resend](https://resend.com) has a free tier (3,000 emails/month). It needs a domain you own (see §6). Google sign-in doesn't depend on email, so it works from day one.

### 3d. Google sign-in
1. Go to the [Google Cloud Console](https://console.cloud.google.com/) and create a project (e.g. "Morning Glory").
2. **Google Auth Platform → Branding** (older consoles: *APIs & Services → OAuth consent screen*):
   - App name, support email and logo.
   - **Authorized domains:** `<your-project-ref>.supabase.co` and, later, your own domain.
   - **Audience:** External. Click **Publish app**, or only test users will be able to sign in.
   - **Data access / scopes:** `openid`, `.../auth/userinfo.email`, `.../auth/userinfo.profile`. These basic scopes don't need Google verification.
3. **Clients → Create client → Web application**:
   - **Authorized JavaScript origins:** `http://localhost:3000`, `https://morning-glory.io`
   - **Authorized redirect URIs:** `https://<your-project-ref>.supabase.co/auth/v1/callback`. Supabase shows this exact URL on the Google provider page.
4. Copy the **Client ID** and **Client secret** into Supabase → **Authentication → Sign In / Providers → Google**, turn it on and save.

### 3e. Load the content
1. Restart `npm run dev`, then sign in with your `ADMIN_EMAIL`.
2. Open **`/admin`**. For each game, click **Import N seed … from /data**.
3. From now on you can add and edit content in `/admin` instead of editing the JSON files.

### 3f. Free-tier gotcha
Supabase pauses free projects after about a week with **no activity**. A live site with daily players won't hit this. If it does pause, un-pause it from the dashboard.

---

## 4. Deploy to Vercel

1. Push this folder to a GitHub repo.
2. Go to <https://vercel.com/new>, import the repo and keep the defaults (Framework: Next.js).
3. Under **Environment Variables**, add everything from `.env.example`. Set `NEXT_PUBLIC_SITE_URL` to the URL Vercel gives you, e.g. `https://morning-glory.io`.
4. Click **Deploy**. If you only learn the final URL after the first deploy, update `NEXT_PUBLIC_SITE_URL` and redeploy (**Deployments → … → Redeploy**). `NEXT_PUBLIC_*` values are baked in at build time.
5. Add that URL to the Supabase redirect URLs (§3b) and the Google JavaScript origins (§3d).

> 💸 **Vercel's Hobby (free) plan is for non-commercial use only.** Showing ads counts as commercial use, so move to Vercel Pro when you switch AdSense on. Supabase's free tier has no such restriction.

---

## 5. Ads (Google AdSense)

Manual units only. Leave **Auto ads off**. Auto ads can cover the game controls.

| Placement | Where it renders | Env var |
|---|---|---|
| `top` | Inside the written guide under a game, after the opening paragraph. Never above or over the controls. | `NEXT_PUBLIC_ADSENSE_SLOT_TOP` |
| `home` | In the editorial section under the home page game list. | `NEXT_PUBLIC_ADSENSE_SLOT_HOME` |
| `result` | Under the result card, only after that round is finished. | `NEXT_PUBLIC_ADSENSE_SLOT_RESULT` |

The AdSense script loads on the home page and game pages only. It is not included on sign-in, account, admin, policy, archive replays, or error pages. Until a slot id is set, that placement renders nothing in production (a dashed placeholder in `next dev`) and does not leave a blank box. Heights are reserved once a unit is configured, so the page does not jump when the ad paints.

`www.morning-glory.io` 308-redirects to `https://morning-glory.io`, and `www.daily-deal.app` 308-redirects to `https://daily-deal.app` (see `next.config.ts` and `src/middleware.ts`). Add both hosts of whichever domain is live in Vercel. The apex is the canonical host for cookies, canonical tags, and `ads.txt`.

When you're approved:
1. Confirm `NEXT_PUBLIC_ADSENSE_CLIENT_ID` (or the fallback publisher id in `site.config.ts`) and that `public/ads.txt` is the line AdSense gives you.
2. Create three display ad units and set the three env vars above, then redeploy.
3. Turn on Google's consent message (**AdSense → Privacy & messaging**) for the EEA, UK, and Switzerland before personalized ads run there. The privacy policy describes that message.
4. Keep Auto ads off.

---

## 6. Custom domain (later)

1. **Buy the domain** (Cloudflare, Namecheap, Porkbun, …).
2. **Vercel → Project → Settings → Domains → Add** `dailydeal.com` and `www.dailydeal.com`. Vercel shows the DNS records to create: usually an `A` record for the apex and a `CNAME` for `www`. Add them at your registrar. HTTPS is set up automatically within minutes.
3. Update everything that stores your URL:
   - Vercel env: `NEXT_PUBLIC_SITE_URL=https://dailydeal.com`, then **Redeploy**
   - Supabase → Auth → URL Configuration: **Site URL** = new domain, and add `https://dailydeal.com/**` to Redirect URLs
   - Google Cloud → Branding: add `dailydeal.com` to **Authorized domains**; Clients → add `https://dailydeal.com` to **JavaScript origins**
   - AdSense: add the site and update `ads.txt`
4. **Email:** verify the domain in Resend (it gives you DNS records). Then put the SMTP details into Supabase (§3c) and send from something like `play@dailydeal.com`.
5. *(Optional, paid)* Supabase's **custom auth domain** add-on makes the Google consent screen show your domain instead of `xyz.supabase.co`.

---

## 7. Adding and editing content

**Day to day: use `/admin`.**
- Content rotates in **rotation order** (`sort_order`). Never-used items come first; when everything has been used once, the least-recently-used items come back.
- The dashboard counts items "never used" and turns red when you have less than a week left.
- **Switch items "Off" instead of deleting them.** A deleted item breaks the history of any past puzzle that used it.
- Edits apply to future days only. Today's puzzle is already pinned.

**Seeding and bulk edits: `/data/*.json`.** Run `npm run validate-data`, deploy, then click **Import** on `/admin`. Import only adds new ids; it never overwrites rows you've edited.

| File | Fields |
|---|---|
| `listings.json` | `id, location, country, currency, price, details[] ("Label: value"), photos[], photoCredit, dataCredit, internalRef` (older rows with `city, state, beds, baths, sqft, yearBuilt` still work) |
| `quotes.json` | `id, text, isReal, attribution, sourceUrl` (5 are used per day) |
| `startups.json` | `id, name, aliases[], hq, foundedYear, sector, lastRound, lastRoundYear, leadInvestor, oneLiner, logoUrl` |

### Real home prices (Pricele)

Prices come from official open data, so they are real and free to reuse with a credit line (the importers add it):

| Country | Download | Command |
|---|---|---|
| 🇫🇷 France | `curl -L -o 75.csv.gz https://files.data.gouv.fr/geo-dvf/latest/csv/2025/departements/75.csv.gz` (75 Paris, 69 Lyon, 13 Marseille, 06 Nice, 33 Bordeaux) | `node scripts/import-fr-dvf.mjs 75.csv.gz 69.csv.gz --count 40` |
| 🇸🇬 Singapore | `curl "https://data.gov.sg/api/action/datastore_search?resource_id=d_8b84c4ee58e3cfc0ece0d773c8ca6abc&limit=6000&sort=month%20desc" -o resale.json` | `node scripts/import-sg-hdb.mjs resale.json --count 40` |
| 🇺🇸 New York City | see the `curl` at the top of `scripts/import-nyc-sales.mjs` (NYC Open Data) | `node scripts/import-nyc-sales.mjs nyc-sales.json --count 40` |
| 🇬🇧 England & Wales | `curl -o pp.csv http://prod1.publicdata.landregistry.gov.uk.s3-website-eu-west-1.amazonaws.com/pp-monthly-update-new-version.csv` | `node scripts/import-uk-ppd.mjs pp.csv --count 40` (`--types F` for flats only) |
| 🇹🇼 Taipei | `curl -o lvr.zip 'https://plvr.land.moi.gov.tw/DownloadSeason?season=114S3&type=zip&fileName=lvr_landcsv.zip'`, unzip `a_lvr_land_a.csv` | `node scripts/import-tw-lvr.mjs a_lvr_land_a.csv --count 40` |
| 🇮🇪 Ireland | `curl -o PPR-2025.csv 'https://www.propertypriceregister.ie/website/npsra/ppr/npsra-ppr.nsf/Downloads/PPR-2025.csv/$FILE/PPR-2025.csv'` | `node scripts/import-ie-ppr.mjs PPR-2025.csv --count 30` |

Players guess in **US dollars** for every country (rates in `src/games/pricele/fx.ts`); the answer also shows the range in local money. The shipped `data/listings.json` has 230 real sales from these six sources, interleaved by country.

Each importer picks homes spread across price tiers and areas, adds them to `data/listings.json` (re-running never duplicates), and you then deploy and click **Import** on `/admin`.

- **Privacy:** players see only the town/postcode district, a 100k price range and general clues. Street, house/flat number and exact price never reach the browser. The building's address is kept in the admin-only `internalRef` field to help you find a photo.
- **Photos:** listings without a photo show a clean country card. To add one, open it in `/admin`, use the photo-search link in "Building (admin only)" (Geograph for the UK, Wikimedia Commons for Singapore), paste the image URL(s) with the **front of the building first**, and fill in **Photo credit** (CC licences require it). Each wrong guess reveals the next photo and clue.
- Photos of a specific house plus its area and price range point to one household. Flats and apartment blocks (`--types F`, and all HDB data) are the safest, because nobody can tell which flat sold.

The seed content is enough for 30 days of Pricele, 12 days of Who Said It and 40 days of Unicorn.

### Content TODOs before launch
- [ ] **Listings:** all 30 are *fictional* placeholders (made-up prices, generated SVG art). Swap in listings and photos **you have rights to**, e.g. your own, licensed, or from agents with permission. Don't scrape Zillow, Redfin or MLS. Put images in `public/listings/` or Supabase Storage and use those URLs.
- [ ] **Quotes:** check every `isReal: true` quote and its `sourceUrl`. Most links point to the person's Wikiquote page, and none have been clicked through. Least certain: Sara Blakely ("Don't be intimidated…"), Indra Nooyi ("Just because you are CEO…"), Howard Schultz ("people business serving coffee"), Marc Benioff ("business of business is improving the state of the world"), the setting of Bezos's "stubborn on vision", the date of Branson's "train people well enough", and the occasion of Jack Ma's "today is cruel".
- [ ] **Startups:** funding fields were written from memory and need checking, especially the lead investors for SpaceX (tender offer), Canva, Checkout.com, Faire, Shein, ByteDance, Gusto, Ramp, Rippling, Revolut, Monzo, Perplexity, Brex, Waymo and Anthropic. Companies that went public (Klarna, Chime, Figma, Instacart, Hinge Health) list their last *private* round. Keep `sector` within the fixed list so matches mean something.

---

## 8. Adding a 4th game

A game is **one folder + one data file + two registry lines**. Routing, the shared layout, stats, streaks, sharing, the database, leaderboards and the admin editor all work automatically.

1. **Data:** create `data/<things>.json`, an array of objects that each have a unique `id`.
2. **Folder:** copy `src/games/who-said-it/` (the simplest game) to `src/games/<slug>/`, then edit:
   - `meta.ts`: `slug` (becomes the URL; don't change it after launch), name, emoji, Tailwind `gradient`, how-to-play bullets, `distributionBuckets`, `contentLabel`.
   - `types.ts`: your content type and the *view* type (what the player may see).
   - `server.ts`: `import seed from "@data/<things>.json"`, then implement:
     - `itemsPerDay`: how many items one day's puzzle uses.
     - `fields`: drive the admin form (`text | textarea | number | boolean | list | url`).
     - `parseGuesses(raw, items, pool)`: validate untrusted input and return `null` if it's bad.
     - `evaluate(items, guesses, pool)`: return `{ view, result }`, where `result` is `null` until the round is over and then `{ won, bucket, score, summary }`. Only put the answer into `view` once the round is finished.
     - Set `usesPool: true` if you need every item, e.g. for autocomplete.
   - `Game.tsx`: a client component. `const { view, guesses, submit, busy, result } = useGame<Guess, View>()`.
3. **Register it:** add one line to `src/games/registry.ts` and one to `src/games/server-registry.ts`.
4. Deploy, then **Import** its seed on `/admin`.

No database migration is needed, because all content lives in the generic `content_items` table. The home-page "daily streak" automatically starts requiring the new game too.

---

## 9. Renaming the brand

Edit `site.config.ts` (`name`, `tagline`, `logoEmoji`, `contactEmail`). Leave `storagePrefix` unchanged, or every guest loses their stats and streaks.

If you change `timeZone`, also change `'America/Los_Angeles'` in the `user_game_stats` view in the SQL migration.

---

## 10. Security model

| Table | Browser (anon / signed-in user) | Server (service role) |
|---|---|---|
| `profiles` | read all; update **own** row only | — |
| `plays` | read **own** rows only; **no direct writes** | inserts after re-scoring guesses |
| `content_items`, `daily_puzzles` | no access at all | read/write |
| `leagues`, `league_members` | members read; owner edits/deletes; join only via `join_league(code)` | — |
| `user_game_stats` (view) | no access | leaderboards & profiles |

Users can't insert `plays` rows from the browser. If they could, they could post any score. The API route writes them with the service role after confirming who the user is and re-checking their guesses.

**Known limit (true of every daily puzzle game):** someone can play in a private window to learn the answer, then play again signed in. The leaderboards are just for fun, and friend leagues are where the real bragging happens.

---

## 11. How the daily rollover works

- `siteConfig.launchDate` is puzzle #1. The puzzle number is the number of days since then, in `siteConfig.timeZone`.
- The countdown targets the next local midnight and handles DST changes correctly.
- If a tab is open across midnight, the page loads the new puzzle on its own.
