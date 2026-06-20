# DSA Prep Tracker — Project State Summary
> **For next conversation context** · Last updated: 2026-06-20

---

## Project Location & Stack

| Item | Value |
|---|---|
| **Path** | `/Users/balagowda/Code/DSA-app-01` |
| **Framework** | React + Vite |
| **Styling** | Vanilla CSS (`src/index.css` — ~2500 lines) |
| **Routing** | State-based (no React Router), `currentPage` state in `App.jsx` |
| **Persistence** | `localStorage` only (no backend) |
| **Font** | Inter (Google Fonts) |

---

## Page Flow / Routing

```
landing  →  login / signup  →  welcome  →  tracker
   ↑                               ↑
(default if no user)     (back arrow from tracker)
```

- **`currentPage`** state in `App.jsx` controls which page renders
- Initialises to `'welcome'` if `localStorage['dsa-prep-user']` exists, else `'landing'`
- Auth is **mock only** — stores `{ email, name }` in `localStorage['dsa-prep-user']`
- Tracker data stored separately in `localStorage['dsa-prep-tracker-v1']`

---

## All Pages & Their Components

### 1. `LandingPage.jsx` — Public hero page
- Sticky header: logo, theme toggle, Login / Sign Up buttons
- **Auto-rotating coding quotes** ticker strip (4.5s interval, 6 quotes)
- **3D tilt card** (CSS perspective + hover to flatten): SVG artwork with:
  - Grid background lines (static)
  - Floating base plate (`float-element base-plate`)
  - 3 floating cards: **Reminder alert**, **Donut progress map**, **Streak badge**
  - Fixed animation glitch: nested `<g>` pattern — outer `transform` attr for position, inner `className` for CSS animation
  - Animation classes: `card-reminder` (0s), `base-plate` (0.7s), `card-analytics` (1.4s), `card-streak` (2.1s)
- 3-column feature grid (Spaced Repetition, Coding Tips, Solved Metrics)
- `AppFooter` rendered below from `App.jsx`

### 2. `AuthPages.jsx` — Login + Signup (shared component)
- `initialMode` prop: `'login'` or `'signup'`
- Floating-label inputs (CSS: `input:not(:placeholder-shown) ~ label` pattern)
- Password show/hide toggle
- Client-side validation: email regex, password ≥6 chars, name required for signup
- 1s mock delay → spinner → writes to `localStorage['dsa-prep-user']` → navigates to `'welcome'`
- "Back to Home" button → `'landing'`
- Toggle between login/signup inline (no navigation)
- **No footer** on auth pages

### 3. `WelcomePage.jsx` — Post-auth dashboard
- Transparent sticky header (blends with page — no border)
- Hero: `radial-gradient` glow, pulsing **"Solve Now"** button → navigates to `'tracker'`
- **Railway track layout** (2-column grid):
  - **Left — Wavy green track**: Two parallel sinusoidal rails (cubic bézier path), 4 nodes at peaks/valleys aligned to 4 tip card slot centers (slot height 155px each, total 620px)
    - Node anatomy: ambient halo circle + mid ring + solid core + specular white dot (all **static**, no animation)
    - Dashed connector line from each node to card edge
  - **Right — Straight blue track**: Two vertical rails + horizontal sleepers/ties, 3 nodes at slot centers (slot height 207px, total 620px)
    - Same static node anatomy, blue colour
  - Hover on cards: **in-place glow only** (no `translateX`) — `box-shadow: 0 0 0 1px var(--color), 0 4px 24px rgba(...)` — avoids overflow clip
  - Track containers: `overflow: visible` (critical for hover glow)
- `AppFooter` included at bottom of this component
- Sign Out clears `localStorage['dsa-prep-user']` → `'landing'`

### 4. `AppFooter.jsx` — Reusable footer
- Used in: `LandingPage` (via `App.jsx`) and `WelcomePage` (self-contained)
- **Not** used in tracker workspace or auth pages
- Ultra-thin separator: `border-top: 0.5px solid rgba(128,128,128,0.18)`, transparent background

### 5. Tracker Workspace (`currentPage === 'tracker'`)
Two-panel layout inside `.app-shell`:

#### `TopicPanel.jsx` (left sidebar, resizable 300–560px)
- Topic list with pie chart (solved ratio per topic using SVG `stroke-dasharray`)
- "All Problems" view, "Reminders" view
- Add topic inline input
- Stats strip (total problems, solved count)

#### `ProblemPanel.jsx` (right main area)
- Header: topic name, rename/delete topic actions
- Theme toggle button (sun/moon icon)
- "Add Problem" button
- Search bar (by name / by topic tag / by link)
- Reminder filter tabs: **3 days** (red), **7 days** (yellow), **15 days** (blue)
- Problems table with sort by: number, name, solved status
- `onGoHome` prop → navigates to `'welcome'`

#### Supporting tracker components
| Component | Purpose |
|---|---|
| `ProblemModal.jsx` | Add/Edit problem form (name, link, tags ×2, per-tag tip text, reminder date picker, solved toggle) |
| `DialogModal.jsx` | Custom promise-based alert/confirm replacing native `window.confirm` |
| `ProblemRow.jsx` | Single row in problem table with reminder indicator icons |
| `ProblemTable.jsx` | Table wrapper with sortable column headers |
| `RemindersFilter.jsx` | 3/7/15 day filter pill buttons |
| `RemindersTable.jsx` | Filtered view of reminder-set problems |
| `ContentHeader.jsx` | Top bar of problem panel |
| `StatsStrip.jsx` | Solved/Total count strip |
| `TableTools.jsx` | Search and sort controls |
| `ProgressSummary.jsx` | Mini progress bar under topic header |
| `SettingsDropdown.jsx` | Per-problem kebab menu |

---

## Data Model

### Problem object (stored in `localStorage['dsa-prep-tracker-v1']`)
```js
{
  id: "uuid",
  number: "1",           // display order string
  name: "Two Sum",
  link: "https://leetcode.com/...",
  tags: ["Array"],       // max 2 tags from topics list
  descriptions: {
    "Array": "Use a hash map..."  // per-tag tip text
  },
  solved: false,
  reminderDays: "3" | "7" | "15" | "",   // blank = no reminder
  reminderSetAt: "2026-06-20",            // ISO date string, set when reminder chosen
  reminderDueDate: "2026-06-23"           // computed: setAt + days
}
```

### Reminder logic (`dsaUtils.jsx` → `getDynamicReminderCategory`)
- Reminders are **forward-looking dates**: user picks 3/7/15, app computes `dueDate = setAt + N days`
- **Dynamic category** based on days remaining to dueDate:
  - `reminderDays=15, remaining>7` → blue (15 category)
  - `reminderDays=15, remaining 3–7` → yellow (7 category)
  - `remaining<3` or overdue → red (3 category)
- `isReminderDue`: `today >= dueDate`
- **No backend** — category shifting is computed fresh on each render from stored dates

---

## CSS Design System (`src/index.css`)

### CSS Variables — Dark mode (`:root`)
```css
--bg: #050907          --panel: #09110d       --panel-2: #0d1714
--green: #20e686       --blue: #24a8ff        --danger: #ff657a
--text: #eafff5        --text-strong: #eafff5 --muted: #8fb4a5
--line: #17332b        --line-strong: #1f5a47
--panel-bg-translucent: rgba(13,23,20,0.82)
```

### CSS Variables — Light mode (`:root.light-theme`)
```css
--bg: #fafcfb          --panel: #f0f4f2       --panel-2: #e5ede9
--green: #0aab60       --blue: #007acc        --danger: #d02d44
--text: #4e5a54        --text-strong: #05160e --muted: #5c7066
--line: #ccdcd3        --line-strong: #a5c0b3
--panel-bg-translucent: rgba(240,244,242,0.85)
```

### Theme toggle mechanics
- Stored in `localStorage['dsa-prep-theme']`, default `'dark'`
- Toggle adds/removes `.light-theme` class on `document.documentElement`
- Theme toggle button present on: LandingPage header, AuthPages header, WelcomePage header, ProblemPanel header (tracker)

### Key CSS patterns used
- **Glassmorphism**: `background: var(--panel-bg-translucent)` + `backdrop-filter: blur()`
- **Reminder dot indicators**: Double circle SVG pattern (inner solid + outer ring glow), `box-shadow` for glow effect
- **3D tilt card**: `transform: rotateY(-6deg) rotateX(4deg)` → hover resets to identity
- **Floating SVG elements**: `animation: svg-float 4s ease-in-out infinite` with staggered `animation-delay`; uses **nested `<g>` pattern** to avoid transform conflict between SVG attribute and CSS animation
- **Auth floating labels**: `input:not(:placeholder-shown) ~ label` selector lifts label to top

---

## Key Technical Decisions Made

| Decision | Rationale |
|---|---|
| No React Router | User requested state-based routing only |
| Mock auth only | No backend available; localStorage stores user |
| `overflow: visible` on track halves | Required for hover glow not to clip |
| Nested `<g>` in SVG floats | SVG `transform` attr + CSS `transform` anim conflict → outer `<g transform>` for position, inner `<g className>` for animation |
| No `translateX` on card hover | Cards inside fixed-height containers; translate causes clipping, replaced with in-place glow |
| Reminder dates computed on render | No backend scheduler; `getDynamicReminderCategory()` runs on every render using stored `reminderSetAt` + `reminderDueDate` |
| Separate text contrast variables | `--text-strong` for headings, `--text` for body, `--muted` for secondary text — separate per theme |

---

## Known Limitations / Future Work

- **Auth is mock** — no real signup/login, no password hashing, no server
- **Reminder scheduling is frontend-only** — dynamic category logic works but no push notifications or backend cron
- **No data export/import** — all data lives in localStorage (single device)
- **No drag-and-drop** reordering of topics or problems
- `--yellow` CSS variable referenced in LandingPage streak card SVG but may not be defined in `:root` — verify before using in new components

---

## Files Reference

| File | Size | Role |
|---|---|---|
| `src/App.jsx` | 15 KB | Root component, all state, page router |
| `src/index.css` | 51 KB | Entire design system + all component styles |
| `src/utils/dsaUtils.jsx` | 7.6 KB | Utility functions + platform icons SVG |
| `src/components/LandingPage.jsx` | 12.2 KB | Public landing page |
| `src/components/WelcomePage.jsx` | 12.3 KB | Post-auth dashboard with railway track |
| `src/components/AuthPages.jsx` | 8.6 KB | Login/Signup combined component |
| `src/components/AppFooter.jsx` | 0.6 KB | Shared footer |
| `src/components/TopicPanel.jsx` | 8.3 KB | Left sidebar with topic list + pie chart |
| `src/components/ProblemPanel.jsx` | 2.7 KB | Right panel shell |
| `src/components/ProblemModal.jsx` | 8.7 KB | Add/edit problem modal form |
| `src/components/ProblemRow.jsx` | 3.1 KB | Table row with reminder indicators |
