# PrepDeck — Project State Summary
> For picking the project back up later · Last updated: 2026-09-02

---

## Stack & location

| Item | Value |
|---|---|
| **Path** | `/Users/balagowda/Documents/Code/dsa_prep` |
| **Frontend** | React 19 + Vite 8, vanilla CSS (`src/index.css`) |
| **Backend** | Local Node HTTP server, **zero dependencies** (`server/`) |
| **Persistence** | Plain JSON files in `data/` (gitignored) |
| **Auth** | Single pre-registered admin; scrypt hash + HMAC session token |
| **Routing** | Named-route table over the History API (`src/utils/router.js`) |
| **Run** | `npm run dev` — API on :8989, Vite on :5173, `/api` proxied |

---

## Structure: two tracks

```
landing (/)
  ├── DSA (/dsa)                    green accent
  │     ├── /dsa/problems[/:topic]  problem board + reminders
  │     └── /dsa/notes[/:topic]     notes workspace
  └── System Design (/system-design)  blue + violet accent
        ├── /system-design/topics[/:category]  concept board
        ├── /system-design/cases               case studies
        └── /system-design/notes[/:concept]    notes workspace
/signin    login only — no registration
/profile   shared by both tracks
```

The header `AppHeader` carries a **section switcher** (DSA ⇄ System Design) on the
two home pages. Workspace pages have a `Home` button instead, which returns to
that section's home.

---

## Routing

`src/utils/router.js` owns a route table of `{ name, path, section, public }`.
The app navigates by **name**, never by assembling path strings:

```js
navigate('sd-topics', { slug: 'caching' })   // -> /system-design/topics/caching
```

- `matchRoute(pathname)` → `{ name, params, section, public }`
- `buildPath(name, params)` → pathname
- `slugify` / `findBySlug` convert between topic names and URL slugs
- Auth guard runs in three places: cold load (`resolveInitialRoute`), `navigate()`,
  and `popstate`. Landing on a protected URL while signed out redirects to
  `/signin` and remembers the destination for after sign-in.

---

## Data flow

`App.jsx` holds all state and every mutation handler.

- **`commit(updater)`** — updates `data` state *and* a `dataRef` synchronously.
- **`enqueue(task)`** — chains API writes so they reach the server in order.
- **`patchRecord(resource, key, id, patch)`** — reads the record's latest value
  from `dataRef`, applies optimistically, then reconciles with the server.
  Used by the rapid-fire controls (checklist pips, confidence dots, solved
  toggle) where a burst of clicks would otherwise overwrite each other.
- **`run(action)`** — wraps calls, surfacing failures as a toast rather than a
  silent `console.error`; a 401 signs you out.

---

## System Design model

**Concept** (`data/sd-topics.json`) — 34 seeded across 7 categories:

```js
{ id, name, category, status, confidence /* 0-5 */, keyPoints,
  resources: [{ label, url }], reminderDays, reminderSetAt, reminderDueDate }
```
Statuses: `not-started` → `learning` → `revising` → `mastered`.

**Case study** (`data/sd-cases.json`) — 14 seeded:

```js
{ id, title, difficulty, status, prompt, link, design, tags: [conceptName],
  checklist: { requirements, estimation, api, dataModel, highLevel,
               deepDive, bottlenecks }, reminder* }
```

The **seven passes** are the core idea: the same framework an interviewer walks
you through. They are defined once in `server/seed.js` (`CASE_STEPS`), served at
`GET /api/meta`, and drive the case checklist, the card pips, and the "Seven
Passes" rail track on the System Design home. Ticking pips auto-advances status
(`not-started` → `in-progress` → `done`).

---

## Reminders

Shared between both tracks via `src/utils/dsaUtils.jsx`. A concept counts as
"solved" for scheduling purposes when its status is `mastered`.

> **Fixed 2026-09-02:** dates were formatted with `toISOString()`, which is UTC.
> In IST (UTC+5:30) every computed due date landed a day early. `formatLocalDate`
> now formats from local calendar components. Verified across five timezones.

---

## Reusable components

| Component | Purpose |
|---|---|
| `shared/RailTrack.jsx` | The railway motif, **generated** for any node count. Replaced the hand-tuned fixed geometry; node positions are computed so they always align with card-slot centres. Pass `slotHeight` matching the slot's inline height. |
| `shared/AppHeader.jsx` | Logo + section switcher + theme + profile menu |
| `shared/Icon.jsx` | Every line icon, on a 24×24 grid using `currentColor` |
| `shared/Donut.jsx` | Progress ring (`stroke-dasharray`) |
| `shared/ProfileMenu.jsx` | Avatar dropdown with outside-click and Escape |
| `sysd/StatusControls.jsx` | `StatusPill`, `ConfidenceDots`, `ChecklistPips` |
| `NotesPage.jsx` | One notes workspace, used by **both** tracks via `sectionLabel` / `homeRoute` / `accent` props |

**Modals** (`ProblemModal`, `SysDTopicModal`, `SysDCaseModal`) are mounted only
while open and keyed by record id, so their draft state initialises from props
with no prop-sync effect.

---

## API

All routes require `Authorization: Bearer <token>` except `/auth/login` and `/meta`.

```
POST   /api/auth/login          { username, password } -> { token, user }
GET    /api/meta                categories + caseSteps
GET    PUT  /api/profile
PUT    /api/profile/password
GET    POST /api/topics         PUT DELETE /api/topics/:name
GET    POST /api/problems       PUT DELETE /api/problems/:id
GET    POST /api/notes          PUT DELETE /api/notes/:id
GET    POST /api/sd/topics      PUT DELETE /api/sd/topics/:id
GET    POST /api/sd/cases       PUT DELETE /api/sd/cases/:id
GET    POST /api/sd/notes       PUT DELETE /api/sd/notes/:id
```

Renaming a DSA topic cascades server-side: problem `tags`, the per-tag
`descriptions` keys, and note `topic` fields are all rewritten.

---

## Things to know

- **`data/` is gitignored** — `config.json` holds your password hash.
- Deleting `data/` and restarting re-seeds everything, including the default
  `admin` / `admin123` account.
- Writes are atomic (temp file + rename) and serialised per file in `store.js`.
- No test suite. `npm run lint` is clean; date helpers were verified with an
  ad-hoc script across timezones.
- The two "All" sentinels are strings, not ids: `All Problems` / `All Notes` /
  `All Concepts`.
