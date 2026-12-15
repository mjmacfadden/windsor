# Windsor Greetings

Hand-crafted digital greeting cards: pick a design, write a note, share a link.
This is the Next.js version of the site, built to deploy on Vercel, with user accounts.

## What's new compared to the static site

- **Accounts.** Sign in with an emailed link (or Google, once configured). The first sign-in creates the account. There are no passwords to store or reset.
- **Saved cards.** When you're signed in, Share saves the card and gives it a short link like `/c/k7m2qx9p`. **My cards** (`/account`) lists what you've sent, with copy and delete.
- **Synced favorites.** Stars are saved to your account and follow you to any device. Stars you set before signing in are moved into the account automatically.
- Everything else works as before, and old shared links (`/?to=…&imageId=…&hide=true`) still open.

## The stack, piece by piece

| Piece | What it does here | Where |
| --- | --- | --- |
| **Next.js** (App Router) | The framework. Each folder in `app/` is a URL. Pages render on the server, then become interactive in the browser. | `app/` |
| **React** | The UI. *Server Components* (the default) run on the server and can read the database. *Client Components* (`"use client"` at the top) run in the browser and handle clicks and typing. | `components/` |
| **Server Actions** | Functions in a `"use server"` file that the browser calls like ordinary functions; Next.js sends a POST behind the scenes. Used for saving cards and favorites. | `app/actions.ts` |
| **Auth.js** (`next-auth` v5) | Sign-in, sessions, and account creation. | `auth.ts` |
| **Postgres** | The database: accounts, sessions, favorites, sent cards. **Neon** on Vercel, a private local copy in development. | |
| **Drizzle ORM** | Defines tables in TypeScript and writes the SQL. | `db/schema.ts`, `drizzle/` (migrations) |
| **Vercel** | Hosting. Every push to GitHub builds and deploys automatically; every branch gets its own preview URL. | |
| **Resend** | Sends the sign-in emails in production. | |
| **Bootstrap** | Same styling as before, now installed from npm instead of a CDN. | `app/globals.css` |

### Project map

```
app/
  layout.tsx            wraps every page: fonts, CSS, header with "Sign in" / "My cards"
  page.tsx              /            the card maker (also opens old-style shared links)
  c/[slug]/page.tsx     /c/<id>      a saved card, view only
  account/page.tsx      /account     My cards: sent cards and favorites
  signin/page.tsx       /signin      sign in or create an account
  signin/check-email/   /signin/check-email   "we sent you a link"
  api/auth/[...nextauth]/route.ts   Auth.js endpoints
  actions.ts            Server Actions (save card, favorites, sign in/out)
components/
  CardDesigner.tsx      the interactive card maker (client)
  FlipCard.tsx          the card with front and back (client)
  CardViewer.tsx        what the recipient sees (client)
lib/
  designs.ts            the catalog of card designs and categories
  data.ts               database reads (server only)
db/
  schema.ts             table definitions
  index.ts              database connection
drizzle/                generated SQL migrations
scripts/
  dev.mts               starts local Postgres + Next.js for `npm run dev`
  migrate.mts           applies migrations (runs before every build)
public/img/             card images (unchanged from the old site)
```

**To add a card design:** put `name.jpg` in `public/img/` and a thumbnail in `public/img/thumbs/`, then add a line to `lib/designs.ts`.

## Run it on your Mac

Needs Node.js 20 or later.

```bash
npm install
```

If there's no `.env.local` yet, create one with a random `AUTH_SECRET` (`.env.example` lists every setting):

```bash
echo "AUTH_SECRET=$(openssl rand -base64 33)" > .env.local
```

```bash
npm run dev
```

Open http://localhost:3000.

`npm run dev` starts a private Postgres for this project (data in `./.pgdata`; delete that folder to start fresh), applies migrations, then starts Next.js. **No email is sent locally:** when you sign in, the sign-in link is printed in the terminal. Open it to finish.

Other commands:

| Command | Does |
| --- | --- |
| `npm run build` | Production build, as Vercel runs it |
| `npm run lint` | Check the code |
| `npm run db:generate` | After editing `db/schema.ts`, write a new migration into `drizzle/` (commit it) |
| `npm run db:studio` | Browse the database in your browser (with `DATABASE_URL` set) |
| `npm run dev:remote-db` | Run locally against the `DATABASE_URL` in `.env.local`, e.g. your Neon database |

## Deploy to Vercel

### 1. Create the project

1. Push this branch to GitHub.
2. Sign up at [vercel.com](https://vercel.com) with your GitHub account.
3. **Add New → Project**, pick the `windsor` repository, and press **Deploy**. Vercel detects Next.js, so there are no settings to change. The first deploy will build, but sign-in won't work until steps 2 and 3 are done.

From now on, every `git push` deploys automatically. Pushes to `main` go to production. Pushes to any other branch get a **Preview** URL, which is a good place to try changes before they go live.

### 2. Add the database

1. In the project, open the **Storage** tab → **Create Database** → **Neon** (Postgres). The free plan is plenty.
2. Connect it to the project for all environments. This adds `DATABASE_URL` (and a few others) to the project's environment variables.

Tables are created by `npm run build` (it runs `scripts/migrate.mts` first), so the next deploy sets everything up.

### 3. Environment variables

In **Settings → Environment Variables**, add:

| Name | Value |
| --- | --- |
| `AUTH_SECRET` | Run `openssl rand -base64 33` and paste the output. Use a different value from your local one. |
| `AUTH_RESEND_KEY` | An API key from [resend.com](https://resend.com) (see below) |
| `AUTH_EMAIL_FROM` | e.g. `Windsor Greetings <hello@windsorgreetings.com>` |

Then **Deployments → ⋯ → Redeploy**, because environment variables only apply to new deploys.

**Resend setup:** create a free account, then **Domains → Add domain** `windsorgreetings.com` and add the DNS records it shows at your domain registrar. Until the domain is verified, Resend only delivers to your own email address, which is enough for testing. Then create an API key.

**Google sign-in (optional):** in the [Google Cloud console](https://console.cloud.google.com/apis/credentials), create an OAuth client ID (type "Web application") with this redirect URI: `https://windsorgreetings.com/api/auth/callback/google`. Add its ID and secret as `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET`, then redeploy, and a "Continue with Google" button appears. Google only allows exact redirect URLs, so on Preview deploys use the email link instead.

### 4. Move windsorgreetings.com from GitHub Pages

Do this once you're happy with the Vercel version:

1. In Vercel, **Settings → Domains**, add `windsorgreetings.com` (and `www`). Vercel shows the DNS records to set at your registrar.
2. Update those DNS records. Links shared from the old site keep working.
3. Merge this branch into `main` and turn off GitHub Pages under the repository's **Settings → Pages**. (This branch no longer has `index.html` or `CNAME`, so Pages would stop serving the site anyway.)

### Optional: the Vercel CLI

```bash
npm i -g vercel
```

```bash
vercel link
```

```bash
vercel env pull .env.local
```

`vercel link` connects this folder to the project. `vercel env pull` downloads the project's environment variables, so `npm run dev:remote-db` runs locally against your Neon database. Be careful: that's real data. It overwrites `.env.local`, so keep your local `AUTH_SECRET` if you need it.
