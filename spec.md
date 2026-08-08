# CanvasForge — Technical Specification

**Version:** 0.1 (Draft)
**Owner:** [TBD]
**Status:** Proposed
**Last updated:** 2026-08-08

---

## 1. Summary

CanvasForge is a React-based, low-code visual UI and form builder. Users drag components onto a canvas, nest and resize them, configure their properties, preview the resulting interface live, and persist the design as a JSON document. The project is framed primarily as a **frontend systems engineering exercise** — a custom spatial interaction engine, a JSON-driven rendering runtime, and a command-based history system — with a deliberately thin backend (Django + GraphQL + PostgreSQL) used only for persistence and auth.

Target complexity split: **~85–90% frontend, ~10–15% backend.**

---

## 2. Goals and Non-Goals

### 2.1 Goals

- Provide a Figma-like canvas for composing web UIs (forms and simple dashboards) without writing code.
- Represent every UI as a serializable JSON schema (a UI "AST") that can be rendered, edited, saved, and reloaded losslessly.
- Build a **custom** drag-and-drop and resize engine (not solely a wrapper around an off-the-shelf library) to demonstrate spatial-interaction engineering.
- Support arbitrarily nested layouts (rows, columns, containers, tabs, accordions).
- Implement undo/redo via a command pattern with a branching history tree, not a simple linear stack.
- Demonstrate fine-grained React rendering performance: moving/resizing one node must not re-render unrelated nodes.
- Provide a live preview mode that behaves like the real, functioning UI (working inputs, validation, buttons, tables, charts).
- Support responsive per-breakpoint layout properties (desktop / tablet / mobile).
- Persist workspaces via a GraphQL API backed by Django + PostgreSQL.

### 2.2 Non-Goals (initial version)

- Multi-user real-time collaborative editing (e.g., simultaneous cursors, CRDT sync) — out of scope for v1, may be a future extension.
- Code export (React/HTML codegen from the schema) — not required for v1, worth flagging as a stretch goal.
- Theming/white-labeling system.
- Full design-system-grade component library (icons, animations, etc.) — a focused component set is sufficient.
- Enterprise auth (SSO, RBAC, teams/orgs) — basic auth (JWT) only.
- Native mobile app builder — web only.

---

## 3. Core Concepts

### 3.1 Component Library

Components are organized into three groups and dragged from a left sidebar onto the canvas:

| Group | Components |
|---|---|
| Basic | Text Input, Number Input, Select, Checkbox, Radio, Button |
| Layout | Row, Column, Container, Tabs, Accordion |
| Advanced | Data Table, Chart, Stepper, Date Picker, File Upload |

### 3.2 Canvas Editor

Three-pane layout:

```
┌──────────────┬─────────────────────────────┬──────────────┐
│ Component     │                             │ Property     │
│ Library       │           Canvas            │ Inspector    │
└──────────────┴─────────────────────────────┴──────────────┘
```

- Left: draggable component palette.
- Center: the live editable canvas (the rendered component tree).
- Right: property inspector for the currently selected node.

### 3.3 JSON-Driven UI Architecture

The UI is never hardcoded as JSX. It is stored as a schema (a tree of nodes) and rendered through a **component resolver** that maps a `type` string to a registered React component.

**Example schema:**

```json
{
  "id": "page-1",
  "type": "page",
  "children": [
    {
      "id": "row-1",
      "type": "row",
      "children": [
        { "id": "input-1", "type": "input", "props": { "label": "Name", "required": true } },
        { "id": "input-2", "type": "input", "props": { "label": "Email" } }
      ]
    }
  ]
}
```

**Resolution pipeline:**

```
JSON Schema → Component Resolver → React Component → Rendered Canvas
```

**Component registry (illustrative):**

```ts
const componentRegistry = {
  input: InputComponent,
  button: ButtonComponent,
  table: DataTableComponent,
  chart: ChartComponent,
  row: RowComponent,
  column: ColumnComponent,
};
```

### 3.4 Nested Layout Tree

Any node may contain children, forming an arbitrarily deep tree (effectively a UI AST):

```
Page
 └── Row
      ├── Column
      │    ├── Input
      │    └── Button
      └── Column
           └── Card
                ├── Text
                └── Chart
```

---

## 4. Functional Requirements

### 4.1 Drag & Drop Engine

Pipeline:

```
Mouse Down → Drag Start → Pointer Position Tracking → Bounding Box Detection
→ Collision Detection → Drop Zone Determination → Layout Tree Update → Render
```

**Decision point (to be resolved before implementation starts):**

| Option | Description | Trade-off |
|---|---|---|
| A — React-Grid-Layout | Use an existing grid/DnD library | Faster to build, less differentiated |
| B — Custom engine | Build pointer tracking, bounding boxes, collision detection, drop zones, nested-container support, and resize handles from scratch | Slower, but the stronger engineering showcase and the recommended default |

Required capabilities regardless of option chosen:
- Pointer tracking during drag.
- Bounding-box / collision detection against candidate drop targets.
- Drop-zone resolution, including nested containers (drop *into* a column, not just *onto* the page).
- Insertion-position calculation (before/after/inside sibling).
- Visual drop indicators during drag.

### 4.2 Resize Engine

Each node supports:
- Width / height (in grid units or px).
- Min/max width and height constraints.
- Grid snapping.
- Responsive sizing (see §4.6).

```json
{ "width": 6, "height": 3, "minWidth": 2, "maxWidth": 12 }
```

### 4.3 Undo / Redo (Command Pattern)

Implemented as discrete, reversible commands rather than raw state snapshots:

- `AddComponentCommand`
- `DeleteComponentCommand`
- `MoveComponentCommand`
- `ResizeComponentCommand`
- `UpdatePropsCommand`
- `NestComponentCommand`

History is modeled as a **tree**, not a linear stack, so that branching (undo, then perform a different action) does not destroy the original branch's ability to be revisited. Each command must implement `execute()` and `undo()` (and optionally `redo()` if not simply re-executing).

### 4.4 Property Inspector

- Displays editable fields for the selected node's `props` (label, placeholder, required, width, validation rule, etc.).
- Edits apply immediately and are pushed through `UpdatePropsCommand` so they participate in undo/redo.
- Field set shown is driven by the component's own prop schema (see §6.2), not hardcoded per component type in the inspector.

### 4.5 Live Preview

Two rendering modes over the same schema:

| Mode | Behavior |
|---|---|
| Editor | Selection, drag, resize, and inspector all active; components render in an "edit affordance" wrapper |
| Preview | No editor chrome; inputs, validation, buttons, tables, and charts function as they would in production |

### 4.6 Responsive Preview

- Breakpoint switcher: Desktop (1440px), Tablet (768px), Mobile (375px).
- Per-breakpoint overrides on layout-relevant props:

```json
{ "width": { "desktop": 6, "tablet": 12, "mobile": 12 } }
```

### 4.7 Persistence

- Save current workspace (full JSON schema) to the backend.
- Load a previously saved workspace and resume editing.
- Versioning: each save increments a `version` field (see §7).

---

## 5. Non-Functional Requirements

### 5.1 Performance

- Moving, resizing, or editing one node must not trigger a re-render of unrelated nodes in the tree.
- Techniques to apply: `React.memo`, `useMemo`, `useCallback`, Zustand selector-based subscriptions (subscribe to a node's own slice, not the whole tree), stable node IDs, virtualization for large trees/tables, and batched state updates during drag operations.
- Performance claims should be verifiable via the React DevTools Profiler (target: no unrelated component re-renders during a drag or resize of a single node).

### 5.2 Data Integrity

- The schema must round-trip losslessly: save → reload must reproduce an identical tree and identical rendered output.
- All mutations to the tree must go through the command layer so history stays consistent with the actual document state.

### 5.3 Extensibility

- Adding a new component type should require: (1) a renderer component, (2) a prop schema, (3) a registry entry — and nothing else in the drag/drop, resize, or history engines.

---

## 6. Frontend Architecture

### 6.1 State Management (Zustand)

```
editorStore
├── workspace         # top-level document metadata
├── selectedNode       # currently selected node id
├── componentTree      # the JSON schema tree
├── viewport           # current breakpoint (desktop/tablet/mobile)
├── history             # command stack (tree)
├── redoStack
└── editorMode          # 'edit' | 'preview'
```

Conceptual separation of concerns:

| Layer | Responsibility |
|---|---|
| UI State | Selection, hover, active drag |
| Document State | The component JSON tree itself |
| History State | Commands / snapshots for undo-redo |
| Persistence State | Saved/synced version vs. local dirty state |

### 6.2 Component Prop Schema

Each registered component type should declare its own prop schema (used both by the property inspector to render controls, and by validation) — recommend **Zod** for this, since it can validate the schema tree and drive form behavior consistently.

### 6.3 Directory Structure

```
src/
├── components/
│   ├── editor/
│   │   ├── Canvas/
│   │   ├── CanvasNode/
│   │   ├── DropZone/
│   │   ├── ResizeHandle/
│   │   └── SelectionBox/
│   ├── sidebar/
│   │   ├── ComponentLibrary/
│   │   └── ComponentItem/
│   ├── inspector/
│   │   ├── PropertyPanel/
│   │   └── PropertyControls/
│   └── components/          # renderable, end-user-facing components
│       ├── Input/
│       ├── Button/
│       ├── Table/
│       ├── Chart/
│       ├── Stepper/
│       └── Container/
├── engine/
│   ├── collision/
│   ├── drag/
│   ├── resize/
│   ├── layout/
│   └── renderer/
├── state/
│   ├── editorStore.ts
│   ├── historyStore.ts
│   └── workspaceStore.ts
├── history/
│   ├── Command.ts
│   ├── AddCommand.ts
│   ├── MoveCommand.ts
│   ├── DeleteCommand.ts
│   └── ResizeCommand.ts
├── schema/
│   ├── componentSchema.ts
│   └── workspaceSchema.ts
├── graphql/
│   ├── queries.ts
│   └── mutations.ts
└── pages/
    ├── Dashboard/
    └── Editor/
```

---

## 7. Backend Architecture

Kept intentionally minimal — persistence and auth only.

### 7.1 Responsibilities

```
Django
├── Authentication (JWT)
├── Workspace CRUD
└── GraphQL API (Strawberry)
```

### 7.2 Data Model (PostgreSQL)

```
users
 └── workspaces
        ├── id
        ├── name
        ├── layout        (JSONField — the schema tree)
        ├── version        (int, incremented on save)
        ├── owner_id       (FK -> users)
        ├── created_at
        └── updated_at
```

### 7.3 GraphQL API (illustrative)

**Query:**

```graphql
query {
  workspace(id: "123") {
    id
    name
    layout
    version
  }
}
```

**Mutation:**

```graphql
mutation {
  updateWorkspace(id: "123", layout: {...}) {
    id
    version
  }
}
```

### 7.4 Open Questions

- Optimistic concurrency: should `updateWorkspace` reject a save if `version` has moved since the client last loaded it (basic conflict detection)? Recommended: yes, return a conflict error the client can surface.
- Should workspace history (past versions) be retained server-side, or is only the latest version persisted? Recommended for v1: latest version only, with client-side undo/redo covering the editing session.

---

## 8. Tech Stack

**Constraint: every tool below is free/open-source, and the whole stack is chosen to deploy with minimal moving parts (no paid tiers, no managed infra required to get started).**

### 8.1 Frontend (primary focus)

| Technology | Purpose | Cost |
|---|---|---|
| React.js | Core UI | Free, OSS |
| TypeScript | Type safety | Free, OSS |
| Vite | Build tooling | Free, OSS |
| Zustand | Editor state management | Free, OSS |
| Custom Pointer Events (or React DnD) | Drag interactions | Free, OSS |
| React-Grid-Layout | Optional grid engine (fallback/option A) | Free, OSS |
| Recharts | Charts | Free, OSS |
| React Hook Form | Form behavior in Preview mode | Free, OSS |
| Zod | Schema validation | Free, OSS |
| Tailwind CSS | Styling | Free, OSS |
| GraphQL client (urql, lighter than Apollo) | Backend communication | Free, OSS |

### 8.2 Backend

| Technology | Purpose | Cost |
|---|---|---|
| Django | Backend framework | Free, OSS |
| Strawberry GraphQL | GraphQL API layer | Free, OSS |
| PostgreSQL (or SQLite for local/dev) | Database | Free, OSS |
| Django Auth / JWT (djangorestframework-simplejwt or django-graphql-jwt) | Authentication | Free, OSS |
| JSONField | Storing the workspace schema | Built into Django, free |

No paid SaaS is required to build or run this project locally or in a low-traffic deployment.

---

## 9. Deployment (Free Tier, Minimum Setup)

Goal: get a working public URL with **zero cost** and as few moving pieces as possible. Recommended default path:

| Layer | Recommended | Why | Free tier notes |
|---|---|---|---|
| Frontend hosting | **Vercel** or **Netlify** | Zero-config static/Vite deploy from a GitHub repo, auto HTTPS, auto CI on push | Generous free tier, no credit card required for hobby use |
| Backend hosting | **Render** (free web service) or **Railway** (free trial credits) | One-click deploy of a Django app from GitHub, free HTTPS domain | Free web services sleep after inactivity — acceptable for a demo/portfolio project |
| Database | **Neon** or **Supabase** (free managed Postgres) | Free tier Postgres with no local setup; or use SQLite for a purely local/offline demo | Free tier storage caps are far above what a JSON-schema workspace app needs |
| Auth | Self-hosted via Django (JWT) | No third-party auth vendor needed | $0, no external dependency |
| Source control / CI | **GitHub** + GitHub Actions (public repo) | Free for public repos, integrates directly with Vercel/Render | $0 |

### 9.1 Minimum viable deployment (single command mental model)

```
GitHub repo (frontend/ + backend/)
        │
        ├── frontend/  → Vercel (auto-deploy on push to main)
        │
        └── backend/   → Render free web service (auto-deploy on push to main)
                                │
                                └── Neon free Postgres (connection string via env var)
```

- No Docker/Kubernetes required for v1 — both Vercel and Render build directly from the repo.
- No CDN, load balancer, or reverse proxy configuration needed — handled by the platforms.
- Environment variables (DB connection string, JWT secret, allowed CORS origin) are the only manual setup step on each platform's dashboard.

### 9.2 Even simpler alternative (single-service demo)

If a single deployable unit is preferred over separate frontend/backend hosts:
- Build the Vite frontend as static assets and serve them from Django itself (`whitenoise` for static file serving, free/OSS), so the **entire app is one Render/Railway free web service** with SQLite or a free Postgres add-on.
- Trade-off: loses the instant global CDN and auto-preview-deploys that Vercel gives the frontend, but reduces the deployment surface to a single service — appropriate if minimizing moving parts matters more than frontend performance.

### 9.3 What this rules out (for now)

- No paid managed Kubernetes, no paid CDN, no paid GraphQL platform (e.g., no Apollo GraphOS), no paid auth provider (e.g., no Auth0/Clerk paid tiers) — all avoided by using Django's own auth and free hosting tiers.
- If usage later exceeds free tiers (traffic, storage, or backend cold-starts become a problem), that is a scaling decision to revisit post-v1, not a v1 requirement.

---

## 10. Milestones / Suggested Build Order

1. **Schema + Renderer** — Define the JSON schema shape and build the component resolver that renders a static tree (no editing yet).
2. **Component Library** — Build the initial set of Basic components with their prop schemas.
3. **Drag & Drop v1** — Add components onto the canvas from the sidebar (append-only, no nesting yet).
4. **Nesting + Layout Tree** — Support Row/Column/Container drop targets and arbitrary nesting.
5. **Resize Engine** — Add resize handles and width/height constraints.
6. **Property Inspector** — Wire up prop editing against the selected node.
7. **Command Pattern + Undo/Redo** — Replace direct mutations with commands; implement the history tree.
8. **Performance Pass** — Add memoization/selectors; verify with React DevTools Profiler.
9. **Live Preview Mode** — Build the non-editing render path with working interactions.
10. **Responsive Breakpoints** — Add per-breakpoint prop overrides and the breakpoint switcher.
11. **Backend Integration** — Django + Strawberry GraphQL + PostgreSQL; save/load workspaces.
12. **Polish** — Advanced components (Data Table, Chart, Stepper, Date Picker, File Upload), Tabs/Accordion layout components.

---

## 11. Risks / Open Questions

- **Scope risk:** A fully custom drag/drop + resize + collision engine is a substantial undertaking on its own. Recommend timeboxing Option A (React-Grid-Layout) as a fallback if the custom engine (Option B) is behind schedule by the milestone-5 checkpoint.
- **Command pattern complexity:** A branching history tree is more complex than a linear undo stack; confirm this is worth the added complexity for the project's goals (it is a strong talking point but adds real engineering time).
- **Validation ownership:** Decide whether Zod schemas live per-component (co-located) or centrally in `schema/componentSchema.ts` — co-location is recommended for extensibility (§5.3).
- **Preview interactivity fidelity:** Decide how far "working" Preview mode goes — e.g., does Data Table support real sorting/filtering, or is it static sample data? Recommend defining per-component "preview fidelity" expectations before building each advanced component.
- **Auth scope:** Confirm JWT-only auth is sufficient, or whether social login is expected.

---

## 12. Positioning

This project should be pitched as:

> A React-based visual UI runtime and low-code editor with a JSON-driven component AST, a custom spatial interaction engine, command-based branching history, and fine-grained rendering optimization.

...rather than "a drag-and-drop form builder," to correctly represent where the technical complexity lives (frontend engine and runtime, not CRUD).