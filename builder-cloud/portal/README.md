# Builder Cloud portal

A lightweight Next.js portal for Solana Ghana builders. It has a
purple gradient theme with white cards, community logo and Adinkra artwork. Five production npm
dependencies: Next.js, React, React DOM, pg and lucide-react (the icons shadcn/ui uses). The backend is Next.js Route
Handlers. Accounts are stored in Postgres when hosted and in a local SQLite file
during development.

## Run locally

Requires Node 24 and a persistent writable filesystem. From `portal/`:

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. Keep APP_URL exactly aligned with the browser origin
(including the port). Accounts are saved to `data/portal.sqlite`; restarting does
not erase them. Never commit the database or `.env.local`.

From `builder-cloud/`, pair the CLI:

```sh
cargo run -- connect --portal http://localhost:3000
```

The CLI prints a browser URL and eight-character confirmation code. Create an
account or sign in, connect GitHub, confirm the terminal's code, and approve. The
CLI polls for at most ten minutes, confirms your identity, and records the
connection in your portal account. It does not save GitHub credentials or grant
a reusable CLI API credential. It enrolls the CLI connection; deployment remains
unavailable. The portal is accessible immediately after signup, with setup status.

## Tracks

Builders choose a track when they sign up, and can change it from the workspace. There
is one per team on the website, each with an ordered path through the curriculum.
`/signup?track=tokenization` preselects one; the IDs are in `lib/tracks.js`.
An account without a track is asked to choose one before the workspace opens.

## Host on Render

1. In Render, choose **New > Blueprint**, select this repository, and set the
   Blueprint path to `builder-cloud/portal/render.yaml`.
2. Set `DATABASE_URL` to a Postgres connection string. The website's database
   works: the portal creates its tables in a separate `builder_cloud` schema.
3. Register the GitHub OAuth App below, using the Render address, and set
   `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET`. Everything except GitHub and CLI
   linking works without them.
4. For password reset emails, verify a domain you own in [Resend](https://resend.com/domains),
   then set `RESEND_API_KEY` and `RESEND_FROM` (such as `Solana Ghana <hello@your-domain>`).
   Until then, the reset page says it is not switched on.
5. If the portal's address is not `solana-ghana-builder-cloud.onrender.com`, set
   `NEXT_PUBLIC_BUILDER_CLOUD_URL` on the website's Render service and redeploy, so
   the Join buttons open the right place.

`APP_URL` defaults to the address Render assigns. Set it if you add a custom domain.

## GitHub OAuth setup

Register a GitHub OAuth App with:

- Homepage: your `APP_URL`
- Callback: `<APP_URL>/api/github/callback`

Set GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET in `.env.local` and restart. Linking
uses state bound to the signed-in browser session, PKCE, and `read:user`. It does
not request repository scopes or persist GitHub access tokens. One GitHub identity
can belong to only one builder account. A cancelled or expired authorization can
be started again. Without app credentials, signup and login work and the UI
clearly indicates that GitHub linking is unavailable.

## Data and security boundaries

Accounts use salted scrypt password hashes. Random session tokens are stored only
as hashes, expire after seven days, and use HttpOnly/SameSite cookies (Secure on
HTTPS). Mutating browser requests require the configured origin. CLI pairing
separates a private device token from the visible code, expires after ten minutes,
and can only be approved by an authenticated, GitHub-linked builder. Pairing tokens
are consumed once. Password reset links work once, expire after an hour, are stored
only as hashes, and sign out every other session when used. Rate limits per address and per email protect signup/login,
password resets, pairing creation and approval. Expired ephemeral records are pruned on API requests.

This is a single-instance starter, not a public multi-tenant hosting service.
Production requires HTTPS, durable storage/backups with restricted filesystem
permissions, configured GitHub OAuth and password reset emails. Email addresses are
not verified at signup.
SQLite is for local use only; on Render the portal refuses to start without
`DATABASE_URL`, because the disk is wiped on every restart.
The portal stores account/connection data only: it does not execute deployments,
list private repositories, create fake projects, or display invented usage data.

## Verification

```sh
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Set `TEST_DATABASE_URL` to run the API tests against an empty Postgres database; CI
runs them on both. API tests cover persistent accounts, password hashing, session invalidation,
origin checks, password resets with a mocked email provider, missing OAuth config, mocked GitHub callback/PKCE, identity ownership,
expired/replayed state and device tokens, oversized requests, and CLI approval.
Browser tests run the production server, exercise account creation/login/logout,
connection UI and mobile layouts. Screenshots are written to ignored test-results.
OAuth tests mock the provider: they are not evidence of a live GitHub authorization.
The CI portal job runs these checks independently of the Rust CLI job.
