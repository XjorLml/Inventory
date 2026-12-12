<p align="center">
  <img src="public/icons/icon-192x192.png" width="96" height="96" alt="">
</p>

<h1 align="center">Pantry</h1>

<p align="center"><strong>Stock up before the rain.</strong></p>

Pantry keeps count of what you have at home, warns you when something runs low, and helps you stock up before the habagat, the Philippine rainy season from June to October. Its mascot is Bitbit, a small ant who keeps an eye on your shelves.

It's a web app you can install on your phone's home screen. You sign in with Google, and each account's stock is private to it.

## What it does

- **Stock list.** Everything you have at home, with − and + to update the count as you use and buy things. Filter by category and sort the list.
- **Shopping list.** Anything at or below its minimum shows up here, so you know what to buy.
- **Bitbit's moods.** Bitbit is happy when everything is stocked, worried when something is low, and sad when something has run out.
- **Rainy-season reminders.** In the eight weeks before June and all through the habagat, the stock list reminds you to check your emergency kit. That's any category named like "Emergency", "Typhoon kit", "Bagyo" or "Go bag".
- **Local weather (optional).** Turn on **Settings → Local weather** for rain and storm alerts where you are, and the current weather on the stock list. Pantry asks for your location only when you turn this on. It rounds it to about 1 km and keeps it on your device.
- **Assistant.** Ask what you can cook with what you have, or what to buy before a storm. It knows what's in your stock list and sticks to cooking, meals and shopping.
- **Settings.** Manage your products, categories and units. Choose Light, Dark (a rainy night) or System, and send feedback.

## Built with

| | |
|---|---|
| Framework | Next.js 15 (App Router), React 19 |
| Styling | Tailwind CSS 4, Radix UI, Lucide icons |
| Data and sign-in | Supabase: Postgres with row-level security, Google sign-in |
| Assistant | Any OpenAI-compatible chat API (Gemini by default) |
| Weather | Open-Meteo forecast API, called from the browser |
| Tests | Jest and Testing Library |
| Hosting | Vercel |

## Run it locally

You need Node.js 24 (what CI uses) and a Supabase project.

1. Install the dependencies:

   ```bash
   npm ci
   ```

2. Create `.env.local` with at least the two Supabase variables. See [Environment variables](#environment-variables).
3. Start the dev server, then open the address it prints:

   ```bash
   npm run dev
   ```

When you're signed out you'll see the welcome page. Sign in with Google to reach your stock list.

### Supabase setup

- **Tables.** The app uses these columns:
  - `products`: `name`, `quantity`, `low_stock_threshold`, `category_id`, `unit_id`, `user_id`
  - `categories`: `name`, `user_id`
  - `units`: `name`, `user_id`

  `category_id` and `unit_id` are foreign keys to `categories` and `units`. Turn on row-level security so each person can only read and write their own rows.
- **Google sign-in.** Enable the Google provider under **Authentication → Providers**.
- **Redirect URLs.** Under **Authentication → URL Configuration**, allow every address you sign in from, for example `http://localhost:3000/**` and your Vercel address with `/**`. Sign-in returns through `/auth/callback`.

### Environment variables

| Variable | Needed for | Notes |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Everything | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Everything | The project's anon (public) key |
| `AI_API_KEY` | The assistant | Your AI provider's key |
| `AI_BASE_URL` | Optional | An OpenAI-compatible base URL. Default: Gemini's |
| `AI_MODEL` | Optional | Default: `gemini-3.6-flash` |
| `GITHUB_TOKEN` | Feedback in Settings | A token that can create issues in this repo |
| `GITHUB_OWNER`, `GITHUB_REPO` | Optional | Where feedback is filed. Default: `XjorLml` / `pantry` |
| `NEXT_PUBLIC_SEASON_PREVIEW` | Development only | `before`, `during` or `off`: act as if it's that part of the season |
| `NEXT_PUBLIC_WEATHER_PREVIEW` | Development only | `clear`, `rain-soon`, `raining` or `storm`: a made-up forecast |

The weather needs no key.

## Tests

```bash
npm test
```

A test run also updates `test-failures.json`, which CI uses to file bugs. To run the tests without changing that file, use `npx jest --reporters=default`.

## Where things are

```
src/app/          pages: welcome, login, stock list (/), shopping list, assistant, settings
src/components/   UI: brand, mascot (Bitbit), stock, weather, theme, welcome, settings, ui
src/lib/          rules: stock levels and moods, rainy season, emergency kit, weather
public/mascot/    Bitbit's poses and head
public/icons/     app and tab icons (public/manifest.json makes Pantry installable)
scripts/          build-brand-assets.mjs rebuilds Bitbit's stickers and the app icons
```

In development, `/dev/preview` shows every screen and pattern in light and dark with sample data.

## Brand

- **Name.** Write "Pantry" in text. The wordmark is a lowercase "pantry" with "ant" in terracotta.
- **Look.** Light mode is cream and terracotta; dark mode is a rainy night. Headings use Fredoka and body text uses Geist.
- **Bitbit.** The original art is kept out of git because each pose is about 2 MB. To rebuild the stickers and every icon, put the originals in `assets/` and run `node scripts/build-brand-assets.mjs`.

## Deployment

Pantry deploys to Vercel. Set the environment variables in the Vercel project, and add its address to Supabase's redirect URLs. Local weather and installing the app both need HTTPS, which Vercel provides.

## Automation

| Workflow | What it does |
|---|---|
| `ci-tests.yml` | Runs the tests on pushes to `main` and `develop`, on pull requests to `main`, and daily at 06:00 UTC. Failures on `main` and in the daily run are filed as GitHub issues. |
| `keep-alive.yml` | Calls `/api/health` every three days so the free Supabase project doesn't pause. Needs the `VERCEL_URL` secret. |
| `opencode-agent.yml` | An AI agent picks up new issues, review comments, and comments with `/opencode` or `/oc`. Needs the `ANTHROPIC_API_KEY` secret. |
| `bug-fix-manual.yml` | Run it by hand with an issue number to have the agent try a fix. |

## Credits

- Weather data by [Open-Meteo.com](https://open-meteo.com/), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The free API is for non-commercial use only, so a commercial Pantry would need an Open-Meteo subscription.
- Icons by [Lucide](https://lucide.dev). Fonts: [Fredoka](https://fonts.google.com/specimen/Fredoka) and [Geist](https://vercel.com/font).
