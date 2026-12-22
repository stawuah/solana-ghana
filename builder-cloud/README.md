# Solana Ghana Builder Cloud

[![CI](https://github.com/stawuah/solana-ghana/actions/workflows/builder-cloud.yml/badge.svg)](https://github.com/stawuah/solana-ghana/actions/workflows/builder-cloud.yml)
[![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)

**A lightweight deployment platform for Solana Ghana builders. One YAML file per project, no Docker.**

`sgbc` reads a project's configuration and generates what a deploy needs: hardened
systemd units, Caddy routes, and an ordered plan you can review before anything
touches a server.

> **Status: Phase 1.** `sgbc` validates, generates and previews. It does not run
> deployments yet, and there is no hosted service to sign up for.

[Quick start](#quick-start) · [Commands](#commands) · [Portal](#builder-portal) · [Configuration](#configuration) · [Security](#security-model) · [Roadmap](#roadmap) · [Architecture](ARCHITECTURE.md) · [Contributing](CONTRIBUTING.md)

## Why

Solana programs deploy to Solana. Everything around them (frontends, APIs, MCP
servers, bots, workers, indexers) still needs a home. Builder Cloud aims to give
the community shared infrastructure, so a builder doesn't have to learn VPS setup,
SSH, reverse proxies and TLS before shipping a first project.

## Quick start

You need a recent stable [Rust toolchain](https://rustup.rs) (CI uses 1.95.0).

```bash
git clone https://github.com/stawuah/solana-ghana.git
cd solana-ghana/builder-cloud
cargo install --path . --locked

sgbc validate examples/project.yaml
sgbc plan examples/project.yaml
```

To see every generated file without a server, write them to a scratch folder:

```bash
sgbc write examples/project.yaml --root ./scratch
```

## Commands

| Command | What it does |
| --- | --- |
| `sgbc validate <config>` | Checks the configuration and reports what it describes |
| `sgbc render <config>` | Prints the systemd units and Caddy configuration |
| `sgbc plan <config>` | Prints the ordered steps of a first deploy |
| `sgbc deploy <config> --dry-run` | Inspects local checkouts and previews a deploy |
| `sgbc write <config>` | Writes the generated files under a root directory |
| `sgbc connect --portal <url>` | Pairs the CLI with a builder portal account |

All commands except `validate` and `connect` accept `--root`, which defaults to `/srv/solanaghana`.

`sgbc` never creates Linux accounts, clones repositories, runs builds, installs
units into `/etc` or starts services. Those privileged steps wait for Phase 2, when
there is a host to test them on.

## Configuration

```yaml
name: my-solana-project

frontend:
  repo: github.com/user/frontend
  build: npm run build
  port: 3000

backend:
  repo: github.com/user/backend
  build: npm run build
  port: 8080

domain:
  frontend: myproject.solanaghana.dev
  api: api.myproject.solanaghana.dev
```

The [`examples`](examples) folder also covers a [worker](examples/worker.yaml) and
[environment settings](examples/environment.yaml). [ARCHITECTURE.md](ARCHITECTURE.md)
has the full reference.

### Runtime configuration

See `examples/environment.yaml` for per-service public `env` settings and an
`env_file` reference. For example:

```yaml
backend:
  repo: github.com/user/backend
  port: 8080
  env:
    LOG_LEVEL: info
  env_file: backend.env
```

Provision the referenced file separately at
`<root>/secrets/<project-name>/backend.env` with mode 600. On a host, the operator
must own it as root and protect its parent directories. Use `KEY=value` entries;
keep secrets out of YAML. Secret-file values override inline environment settings,
so do not override PORT with a value that disagrees with the configured service.
These settings apply at runtime, not during builds.

`render` and `write` include public values and the file path, never file contents.
`deploy --dry-run` checks the file's existence, type and Unix permissions without
reading it. Offline generation does not require the file. No command provisions,
copies, encrypts or validates secret-file contents. The repository ignores `.env`,
`.env.*`, `*.env` and `/secrets/` as an accidental-commit guard; this does not remove
already tracked files or protect secret values placed in other files.

## Builder portal

The [`portal/`](portal/README.md) Next.js app is an early account and connection
starter: builder signup, a private workspace, and GitHub identity linking approved in
the browser. You need Node.js 24. From `builder-cloud/`:

```bash
cd portal
npm ci
cp .env.example .env.local
npm run dev
```

Then, in another terminal, also from `builder-cloud/`:

```bash
cargo run -- connect --portal http://localhost:3000
```

Accounts and connection status are real. Project hosting is not available yet, and
GitHub linking needs an OAuth app that the operator configures. See the
[portal README](portal/README.md) for setup and its production limitations.

## Deployment dry run

`sgbc deploy project.yaml --dry-run --root ./scratch` inspects service checkout
paths under the selected **local** root and prints a deployment plan. It does
not contact GitHub or a VPS, fetch code, run builds, write deployment files, or
invoke systemd/Caddy. Omitting `--dry-run` is an error: execution is unavailable.

- Missing or empty service directories produce a first-deployment clone plan.
- Existing clean checkouts on the configured branch and origin produce a fetch
  and fast-forward update plan, followed by a service restart.
- Dirty checkouts, untracked files, different origins/branches, detached HEADs,
  non-repository directories, and symlinked checkout paths are rejected.
- Every command identifies its intended root or project-user identity. These
  labels are explanatory, not a shell script to paste into a root terminal.
- Relative roots resolve to absolute paths. Roots accept letters, digits,
  slashes, hyphens, underscores and dots; `/` and parent traversal are rejected.
  This path rule also applies to `render`, `plan`, and `write` because their
  paths appear in systemd and Caddy files.

The plan requires operator provisioning for accounts, runtimes, Caddy imports,
DNS and log permissions. Include dependency installation in `build`, for example
`npm ci && npm run build`. Updates are in place, have no rollback or health
checks, and must stop on failure. Remote branch existence and divergence can
only be checked when a future executor fetches; this dry run does not do so.
`plan` remains an offline template that assumes new checkouts.

Local tests exercise the planned Git/build actions against a temporary repository
as the current test user, including first deployment, updates and failure cases.
They do not establish host permissions, service startup or HTTPS behavior.

See [ARCHITECTURE.md](ARCHITECTURE.md) for the configuration reference and the generated output, and [CONTRIBUTING.md](CONTRIBUTING.md) to work on it.

## How it fits together

```text
GitHub repository → build → systemd service → Caddy (HTTPS) → project.solanaghana.dev
```

| Component | Role |
| --- | --- |
| Ubuntu | Host operating system |
| systemd | Runs and supervises each service |
| Caddy | Reverse proxy and HTTPS |
| Cloudflare | DNS |
| `sgbc` | Turns project YAML into configuration and a deploy plan |

This is the target design. The host itself is Phase 2 work.

## Security model

The planned host is shared, and the first version is for **trusted Solana Ghana
builders**, not arbitrary public code. Builders do not get root access. Each project
has its own directory, Linux user, systemd services, ports and domains. Stronger
isolation and resource controls can come later.

## Roadmap

### Phase 1 — Local development

- [x] Deployment configuration format
- [x] systemd service templates
- [x] Caddy configuration generator
- [x] Project directory structure
- [x] Basic security model
- [x] Local testing
- [ ] Deployment script (execution; deliberately Phase 2, see above)

### Phase 2 — VPS

- [ ] Provision VPS
- [ ] Configure Ubuntu
- [ ] Harden SSH
- [ ] Install Caddy
- [ ] Configure systemd
- [ ] Configure Cloudflare DNS
- [ ] Deploy first project
- [ ] Test HTTPS/subdomains

### Phase 3 — GitHub integration

- [ ] GitHub authentication
- [ ] Repository selection
- [ ] Deployment triggers
- [ ] Deployment logs
- [ ] Automatic redeployment

### Phase 4 — Builder dashboard

- [ ] Builder accounts
- [ ] Project creation
- [ ] GitHub connection
- [ ] Deploy button
- [ ] Project status
- [ ] Logs
- [ ] Domain management

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Before opening a pull request, run:

```bash
cargo fmt --all -- --check
cargo clippy --locked --all-targets -- -D warnings
cargo test --locked
```

On macOS, run the tests with `TMPDIR=/private/tmp cargo test --locked`. The default
temp folder sits behind a symlink, which `sgbc` refuses by design.

## Related

- [Community website](../README.md)
- [Rust-to-Solana curriculum](../curriculum/README.md)

## License

Apache-2.0. See [LICENSE](LICENSE). Copyright 2026 Solana Ghana Community.
