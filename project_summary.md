# DSA Prep Tracker — Project State Summary
> **For next conversation context** · Last updated: 2026-06-20

---

## Project Location & Stack

| Item | Value |
|---|---|
| **Path** | `/Users/balagowda/Code/DSA-app-01/front-end` |
| **Framework** | React + Vite |
| **Styling** | Vanilla CSS (`src/index.css` — ~3500 lines) |
| **Routing** | State-based SPA routing in `App.jsx` (`/`, `/signin`, `/signup`, `/home`, `/problems`, `/problem/[topic]`, `/notes`, `/notes/[topic]`, `/profile`) |
| **Persistence** | `localStorage` only (no backend) |
| **Font** | Inter (Google Fonts) |

---

## Page Flow / Routing

```
landing  →  login / signup  →  welcome  →  tracker / notes / profile
   ↑                               ↑
(default if no user)     (back buttons / home links return to welcome)
```

- **`currentPage`** state in `App.jsx` controls which page renders.
- Initialises to `'welcome'` if `localStorage['dsa-prep-user']` exists, else `'landing'`.
- Auth is **mock only** — stores `{ email, name, password, profilePic, role, bio }` in `localStorage['dsa-prep-user']`.
- Tracker data stored in `localStorage['dsa-prep-tracker-v1']`.
- Notes data stored in `localStorage['dsa-prep-notes-v1']`.

---

## All Pages & Their Components

### 1. `LandingPage.jsx` — Public hero page
- Sticky header: logo, theme toggle, Login / Sign Up buttons.
- **Auto-rotating coding quotes** ticker strip (4.5s interval, 6 quotes).
- **3D tilt card** (CSS perspective + hover to flatten): SVG artwork with:
  - Grid background lines (static)
  - Floating base plate (`float-element base-plate`)
  - 3 floating cards: **Reminder alert**, **Donut progress map**, **Streak badge**
  - Fixed animation glitch: nested `<g>` pattern — outer `transform` attr for position, inner `className` for CSS animation.
  - Animation classes: `card-reminder` (0s), `base-plate` (0.7s), `card-analytics` (1.4s), `card-streak` (2.1s).
- 3-column feature grid (Spaced Repetition, Coding Tips, Solved Metrics).
- `AppFooter` rendered below from `App.jsx`.

### 2. `AuthPages.jsx` — Login + Signup (shared component)
- `initialMode` prop: `'login'` or `'signup'`.
- Floating-label inputs (CSS: `input:not(:placeholder-shown) ~ label` pattern).
- Password show/hide toggle.
- Client-side validation: email regex, password ≥6 chars, name required for signup.
- 1s mock delay → spinner → writes to `localStorage['dsa-prep-user']` → navigates to `'welcome'`.
- "Back to Home" button → `'landing'`.
- Toggle between login/signup inline (no navigation).
- **No footer** on auth pages.

### 3. `WelcomePage.jsx` — Post-auth dashboard
- Transparent sticky header (blends with page — no border).
  - Includes a **Profile Dropdown** avatar button (`.profile-trigger-btn`).
  - Dropdown menu lists **Edit Profile** (navigates to `/profile`) and **Sign Out** (clears user, redirects to `/`).
  - Outside click listener automatically closes the dropdown.
- Hero: `radial-gradient` glow, pulsing **"Solve Now"** button → navigates to `'tracker'`.
- **Your Notes Section**: Added between the Hero and Railway tracks. Includes 3 tilted interactive deck cards that fan out on hover (3D perspective) and navigate to the Notes workspace on click.
- **Railway track layout** (2-column grid):
  - **Left — Wavy green track**: Two parallel sinusoidal rails (cubic bézier path), 4 nodes at peaks/valleys aligned to 4 tip card slot centers (slot height 155px each, total 620px).
    - Node anatomy: ambient halo circle + mid ring + solid core + specular white dot (all **static**, no animation).
    - Dashed connector line from each node to card edge.
  - **Right — Straight blue track**: Two vertical rails + horizontal sleepers/ties, 3 nodes at slot centers (slot height 207px, total 620px).
    - Same static node anatomy, blue colour.
  - Hover on cards: **in-place glow only** (no `translateX`) — `box-shadow: 0 0 0 1px var(--color), 0 4px 24px rgba(...)` — avoids overflow clip.
  - Track containers: `overflow: visible` (critical for hover glow).
- `AppFooter` included at bottom of this component.

### 4. `NotesPage.jsx` — Notes Workspace
Two-panel layout inside `.app-shell`:
- **Left Sidebar**: Extracted topics list with counts matching the tracker page, title, search bar, and "All Notes" navigation.
- **Right Panel**: Header (topic title, back to home button, and "Add Note" button), and notes grid.
  - Note list items display on a vertical railway track overlay.
  - Node markers on the track display chronological counts (1, 2, 3, etc.) centered next to each note card.
  - Dashed connector lines join nodes to the cards.
- **Add Note Modal**: Promise-based form modal (Title, Description, and Topic selection) matching the style of `ProblemModal`.

### 5. `ProfilePage.jsx` — Profile Settings Workspace
- **Header**: Dashboard back button ("Back to Dashboard"), main page title, and theme toggle.
- **Avatar Section**: Circular profile image (100px diameter) with edit pencil overlay. Clicking triggers a file dialog. Supports file-size validation (<2MB) and converts files to base64 data URLs for storage.
- **Inputs Grid**: Floating-label inputs for Username/Full Name, Email Address, Target Role, and Bio.
- **Highlighted Security Row**: Secondary button for "Update Password" placed adjacent to the security advice text: *"We recommend updating your password every 45 days to keep your account secured."*
- **Collapsible Update Form**: Slid-down inline forms to type current password, choose a new password (min 6 characters), and verify changes.

### 6. Tracker Workspace (`currentPage === 'tracker'`)
Two-panel layout inside `.app-shell`:
- **`TopicPanel.jsx` (left sidebar, resizable 300–560px)**
  - Topic list with pie chart (solved ratio per topic using SVG `stroke-dasharray`).
  - "All Problems" view, "Reminders" view.
  - Add topic inline input.
  - Stats strip (total problems, solved count).
- **`ProblemPanel.jsx` (right main area)**
  - Header: topic name, rename/delete topic actions.
  - Theme toggle button (sun/moon icon).
  - "Add Problem" button.
  - Search bar (by name / by topic tag / by link).
  - Reminder filter tabs: **3 days** (red), **7 days** (yellow), **15 days** (blue).
  - Problems table with sort by: number, name, solved status.
  - `onGoHome` prop → navigates to `'welcome'`.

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

## Data Models

### User Details (stored in `localStorage['dsa-prep-user']`)
```js
{
  email: "user@example.com",
  name: "Username",
  password: "password123",  // mock plain password
  profilePic: "data:image/png;base64,...", // base64 string
  role: "Software Engineer",
  bio: "Code daily."
}
```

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

### Notes object (stored in `localStorage['dsa-prep-notes-v1']`)
```js
{
  id: "note-uuid",
  topic: "Array",
  title: "Title of learning",
  description: "Detailed description..."
}
```

---

## CSS Design System (`src/index.css`)

- **Glassmorphism**: `background: var(--panel-bg-translucent)` + `backdrop-filter: blur(16px)`
- **3D notebook fanning**: `transform: rotateY(-18deg) rotateX(10deg)` notebooks that tilt flat, scale up, and spread out on hover.
- **Float label forms**: Absolute labels that slide to the top header (`top: 10px; font-size: 0.72rem`) when input is active or non-empty.
- **Avatar overlay edits**: Absolute pencil icon containers overlaying profile circular buttons, scaling and rotating slightly on hover.
- **Theme toggle mechanics**: adds/removes `.light-theme` class on `document.documentElement`.

---

## Key Technical Decisions Made

| Decision | Rationale |
|---|---|
| No React Router | User requested state-based routing only |
| Mock auth only | No backend available; localStorage stores user, passwords, and images |
| Base64 Image Storage | Enables profile picture customization without database servers |
| Inline Collapsible Password Form | Offers high aesthetic controls and keeps settings self-contained |
| Dynamic Node Numbering on Note Tracks | Connects notes chronologically with custom SVGs stretching to note height |

---

## Files Reference

| File | Size | Role |
|---|---|---|
| `src/App.jsx` | 22 KB | Root component, all state, page routing |
| `src/index.css` | 60 KB | Entire design system + all component styles |
| `src/utils/dsaUtils.jsx` | 7.6 KB | Utility functions + platform icons SVG |
| `src/components/LandingPage.jsx` | 12.2 KB | Public landing page |
| `src/components/WelcomePage.jsx` | 16.4 KB | Post-auth dashboard with railway track & Notes section |
| `src/components/NotesPage.jsx` | 15.0 KB | Notes Workspace list with left sidebar and note entries |
| `src/components/ProfilePage.jsx` | 11.0 KB | User settings, details updater, and password updating forms |
| `src/components/AuthPages.jsx` | 8.6 KB | Login/Signup combined component |
| `src/components/AppFooter.jsx` | 0.6 KB | Shared footer |
| `src/components/TopicPanel.jsx` | 8.3 KB | Left sidebar with topic list + pie chart |
| `src/components/ProblemPanel.jsx` | 2.7 KB | Right panel shell |
| `src/components/ProblemModal.jsx` | 8.7 KB | Add/edit problem modal form |
| `src/components/ProblemRow.jsx` | 3.1 KB | Table row with reminder indicators |
