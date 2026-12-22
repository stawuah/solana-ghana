# Builder Cloud portal

A lightweight Next.js portal for Solana Ghana builders. Uses the community site's
cream and ink foundations with Solana violet–green accents, Sofia Sans typography, community logo and Adinkra
artwork from the sibling `solgh` project. Three production npm dependencies:
Next.js, React and React DOM. The backend is Next.js Route Handlers with Node's
SQLite module and no separate database service.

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

From the repository root, pair the CLI:

```sh
cargo run -- connect --portal http://localhost:3000
```

The CLI prints a browser URL and eight-character confirmation code. Create an
account or sign in, connect GitHub, confirm the terminal's code, and approve. The
CLI polls for at most ten minutes, confirms your identity, and records the
connection in your portal account. It does not save GitHub credentials or grant
a reusable CLI API credential. It enrolls the CLI connection; deployment remains
unavailable. The portal is accessible immediately after signup, with setup status.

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
are consumed once. Basic SQLite-backed rate limits protect signup/login, pairing
creation and approval. Expired ephemeral records are pruned on API requests.

This is a single-instance starter, not a public multi-tenant hosting service.
Production requires HTTPS, durable storage/backups with restricted filesystem
permissions, configured GitHub OAuth, and an operational email verification and
password recovery strategy (neither email delivery nor recovery is implemented).
Do not deploy this SQLite configuration to an ephemeral serverless filesystem.
The portal stores account/connection data only: it does not execute deployments,
list private repositories, create fake projects, or display invented usage data.

## Verification

```sh
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

API tests cover persistent accounts, password hashing, session invalidation,
origin checks, missing OAuth config, mocked GitHub callback/PKCE, identity ownership,
expired/replayed state and device tokens, oversized requests, and CLI approval.
Browser tests run the production server, exercise account creation/login/logout,
connection UI and mobile layouts. Screenshots are written to ignored test-results.
OAuth tests mock the provider: they are not evidence of a live GitHub authorization.
The CI portal job runs these checks independently of the Rust CLI job.
