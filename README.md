# All Work Screen Redesign (Part 1)

A redesign of the **All work** screen (50 jobs across 5 clients) so a manager opening it at 10 AM can spot overdue, blocked, and at-risk work in under 5 seconds.

## The 3 Questions (10 AM Check-in)

1. **What work is already overdue or at risk of slipping today?**
   Quickly surface overdue tasks and urgent incomplete deliverables that need immediate action.

2. **What work is currently blocked, and why?**
   Make blocked items, their owners, clients, and details easy to spot without scanning the entire list.

3. **Which client has the most urgent or at-risk work right now?**
   Show how critical work is distributed across all five clients at a glance.

---

## Removed

- **The single flat 50-row table** — Removed from the default screen so late and blocked items are no longer buried among rows with equal visual weight.

- **Completed (`done`) items from the default view** — Hidden by default (via **Hide Done**) so finished work does not distract from active problems during a morning check-in.

- **Extra summary KPI cards from the desktop `All work` view** — Removed from the top of the desktop `All work` page to keep the screen lighter and less crowded; those KPIs live on the `Overview` page and on mobile where quick filtering helps.

- **Secondary columns on small phone screens** — Simplified the mobile table (`< 768px`) to 6 compact columns (`ID`, `Title`, `Client`, `Brand`, `Type`, `Due`) with colored due pills so tables stay readable without horizontal clutter. Full details stay available on tap.

- **Plain, uniform row styling** — Replaced flat styling with clear visual priority (status pills, priority labels, overdue date highlights, and risk tags) so urgent items stand out without reading every line.

- **Click actions on placeholder `Internal` links (`Admin`, `Hiring`)** — Disabled them visually so navigation stays focused on working production and client views instead of dead links.

## Grouped

- **Work items by risk/priority (default)** — Grouped jobs into **Needs Attention** (overdue, blocked, or urgent), **In Progress** (active or to do), **On Track** (on-schedule active work), and **Completed** (when Hide Done is off), so managers know what to act on first.

- **Flexible `Group by` options** — Added `Priority`, `Status`, `Client`, and `Due Date` grouping so the same live data can be reorganized depending on the task (risk triage, stage tracking, client check-ins, or deadline review).

- **Client stats into ranked workload cards** — Grouped each client's total jobs, overdue, blocked, urgent, done ratio, and owners into **Client Workload Overview** cards (ranked by at-risk work on `Overview`) so managers can spot the highest-risk client without counting rows manually.

- **Secondary filters inside a `Filters` menu** — Grouped `Type`, `Brand`, and `Priority` into one menu while keeping primary controls (`Status`, `Client`, `Owner`, and quick pills like `Overdue`, `Blocked`, `Urgent`, `In Progress`) visible for fast one-click filtering.

- **Data state and theme controls in the sidebar footer** — Grouped **Data state** (`Normal`, `Empty`, `5×`) and **Theme** (`Light` / `Dark`) together at the bottom so utility controls stay easy to find without cluttering the main workspace.

## Moved

- **Default landing view to `Overview`** — Moved high-level KPI cards and ranked client workload cards to the front page so managers get the full risk picture first, then drill into `All work` when needed.

- **Full item lists behind `View all` and `Show all` actions** — Kept only the top 3 items per section on the main view and moved full lists to dedicated sub-pages (`#needs-attention`, `#in-progress`, `#on-track`, `#completed`) and expandable group toggles so the page stays scannable even with 5× data.

- **Full item metadata into a click-to-open detail drawer** — Moved resolved owner names and roles, client brand lists, and exact days overdue into `WorkItemDetailDrawer` on row click, keeping rows compact without dropping any information.

- **Search to a dedicated `#search` page** — Moved search and autocomplete behind a header trigger opening `#search` so the top bar stays clean and discovery has its own focused space.

- **Done work behind the `Hide Done` toggle** — Moved completed items out of the primary triage flow while keeping them one click away.

- **Sidebar navigation into a slide-out drawer on mobile/tablet** — Moved the persistent desktop sidebar into a compact top bar and offcanvas menu on smaller screens so content gets the full screen width.

---

## How to Run

```bash
npm install
npm run dev
```

To build for production:

```bash
npm run build
```

## The Data

- `data/work-items.json` — Contains `today` (used as the current date) and 50 `items` (`id`, `title`, `client`, `brand`, `type`, `status`, `priority`, `owners`, `due`).

- `data/people-and-clients.json` — 
Maps owner initials to full names/roles and lists each client's brands.

- **States supported** (switchable in the sidebar footer):

  - **Normal** — Original 50 items from `data/`

  - **Empty** — 0 items with clear empty-state messages and a quick restore button

  - **5×** — 250 generated items (5× the normal dataset) preserving overdue/upcoming classifications to test high-volume layouts

## AI Tools

- Used AI assistance to organize documentation, review structure against the assignment requirements, and speed up writing/refining this README.
