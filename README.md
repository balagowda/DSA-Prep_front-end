# PrepDeck

A private, single-user workspace for interview prep, split into two tracks:

- **DSA** — a problem board with tags, per-tag tips, and 3/7/15-day spaced-revision reminders, plus a notes workspace.
- **System Design** — 34 concepts across 7 categories with status/confidence/revision tracking, 14 case studies scored against the seven-pass interview framework, and a separate notes workspace.

Everything lives in plain JSON files under `data/` on this machine. No cloud, no accounts, no telemetry.

## Running it

```bash
npm run dev
```

That starts two processes: the local API on `http://localhost:8787` and Vite on `http://localhost:5173`. Open the Vite URL. Ctrl-C stops both.

Other scripts:

| Script | What it does |
|---|---|
| `npm run dev` | API + web together (the normal way to run it) |
| `npm run server` | API only |
| `npm run web` | Vite only |
| `npm run set-password` | Change the sign-in username/password |
| `npm run build` | Production build of the frontend |
| `npm run lint` | ESLint over app, server and scripts |

## Signing in

On first run the server creates `data/config.json` with:

```
username: admin
password: admin123
```

Change it as soon as you like:

```bash
npm run set-password
```

You can also change the password from the Profile page. The password is stored as a scrypt hash with a per-install salt — never in plain text. Sessions are HMAC-signed tokens valid for 30 days, so restarting the server does not sign you out.

There is no registration page: this is a one-person app, and the account is created by the server.

## Your data

| File | Holds |
|---|---|
| `data/config.json` | Sign-in username, password hash, session secret |
| `data/profile.json` | Display name, email, role, bio, avatar |
| `data/topics.json` | DSA topics |
| `data/problems.json` | DSA problems, tags, tips, reminders |
| `data/notes.json` | DSA notes |
| `data/sd-topics.json` | System Design concepts |
| `data/sd-cases.json` | System Design case studies |
| `data/sd-notes.json` | System Design notes |

These are ordinary JSON files — readable, editable, and easy to back up. `data/` is gitignored, because `config.json` contains your password hash.

Writes are atomic (written to a temp file, then renamed) and serialised per file, so an interrupted write cannot leave a half-written file behind.

To start over, stop the server, delete `data/`, and start again — it re-seeds with the default account and the stock concept and case-study lists.

## Layout

```
server/          Local API (Node built-ins only, no dependencies)
  index.js       Routes, auth middleware, bootstrap/seeding
  store.js       Atomic JSON reads/writes with a per-file write queue
  auth.js        scrypt password hashing, HMAC session tokens
  seed.js        Default topics, concepts and case studies
scripts/         dev.js (runs API + web), set-password.js
src/
  App.jsx        Routing, data loading, every mutation handler
  utils/
    api.js       Typed wrapper over the REST endpoints
    router.js    Named-route table over the History API
    dsaUtils.jsx Reminder scheduling and date maths
    sdUtils.js   System Design statuses and progress roll-ups
  components/
    shared/      Icon, ThemeToggle, ProfileMenu, AppHeader, RailTrack, Donut
    sysd/        System Design pages and modals
    ...          DSA tracker components
```
