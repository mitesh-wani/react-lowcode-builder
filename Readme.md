# CanvasForge

CanvasForge is a low-code visual editor for building structured UI layouts and form-based dashboards without writing frontend code. It allows users to drag components onto a canvas, configure properties, resize and nest elements, preview the result live, and persist the workspace as a reusable JSON schema.

## Overview

CanvasForge is designed for rapid prototyping and lightweight form/dashboard composition. Instead of hard-coding screens in JSX, the app stores the UI as a schema tree and renders it dynamically. This makes it easy to edit, preview, and reason about layouts in a visual design environment.

The project combines a React-based editor experience with a lightweight backend foundation for persistence and future API-driven workflows.

## Problem Statement

Most teams still spend too much time moving between design, code, and QA when building simple internal tools, dashboards, and form flows. Repeated UI patterns such as data tables, charts, tabs, containers, and form fields often need to be recreated manually, which slows prototyping and makes iteration expensive.

Many existing tools are either too rigid for custom layout work or too code-heavy for non-engineers. There is a clear need for a visual builder that:

- lets users assemble screens quickly,
- preserves structure in a serializable format,
- supports editing and preview in the same workflow,
- and makes UI iteration faster for product and engineering teams.

CanvasForge addresses this by giving users an intuitive drag-and-drop canvas with configurable properties and a live preview mode.

## Key Features

- Drag-and-drop component library
- Canvas-based visual editing
- Nested layout tree with rows, columns, containers, tabs, and accordions
- Resize and selection interactions for components
- Property inspector for editing fields and responsive settings
- Live preview mode
- Local workspace persistence and undo/redo support
- Command-based editor history model
- Responsive layout controls for desktop, tablet, and mobile views

## Tech Stack

### Frontend
- React 18
- TypeScript
- Vite
- Zustand for state management
- Zod for schema validation
- Recharts for chart rendering
- Lucide React for icons

### Backend
- Django
- SQLite for local development
- GraphQL-ready backend foundation for future workspace persistence and API integration

## Live Link


- [http://localhost:5173/](https://react-lowcode-builder-cnd2-atzsxmy9z-miteshs-projects-82762295.vercel.app/)

If deployed in another environment, update this with your production URL.

## Project Structure

```text
canvas_website/
├── src/
│   ├── App.tsx
│   ├── main.tsx
│   ├── components/
│   ├── engine/
│   ├── history/
│   ├── schema/
│   ├── state/
│   └── styles.css
├── backend/
│   ├── canvasforge/
│   ├── workspaces/
│   ├── manage.py
│   ├── requirements.txt
│   └── README.md
├── package.json
├── vite.config.ts
├── tsconfig.json
├── index.html
├── Readme.md
├── spec.md
└── README.md (backend)
```

## Mandatory Commands

### Frontend setup

```bash
npm install
npm run dev
```

### Frontend build verification

```bash
npm run build
```

### Frontend production preview

```bash
npm run preview
```

### Backend setup

```bash
cd backend
python -m venv .venv
# Windows
.\.venv\Scripts\activate
# macOS / Linux
source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

## Getting Started

1. Install frontend dependencies:
   ```bash
   npm install
   ```

2. Start the frontend development server:
   ```bash
   npm run dev
   ```

3. Open the app in the browser:
   ```text
   http://localhost:5173/
   ```

4. To build the production bundle:
   ```bash
   npm run build
   ```

5. To run the backend locally:
   ```bash
   cd backend
   python -m venv .venv
   .\.venv\Scripts\activate
   pip install -r requirements.txt
   python manage.py migrate
   python manage.py runserver
   ```

## Use Cases

- Rapid UI prototyping for internal tools
- Form builder for business workflows
- Dashboard mockup generation
- Structured config-driven UI design
- Reusable component composition and layout iteration

## Future Improvements

- Real backend workspace CRUD APIs
- User authentication and workspace sharing
- More reusable component types
- Code export generation
- Better drag/drop precision and animation
- Multi-page project management

## License

This project is currently for educational and prototype use.

## Status

Active prototype / MVP editor for visual UI composition.
