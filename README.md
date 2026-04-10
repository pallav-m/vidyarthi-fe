# Vidyarthi — Frontend

A role-based school management system built with React, TypeScript, and Vite. Supports three roles: **Admin**, **Teacher**, and **Student**, each with their own dashboard and feature set.

---

## Tech Stack

- **React 19** + **TypeScript**
- **Vite** (dev server on port 3000)
- **React Router v7** — client-side routing with role-based protected routes
- **TanStack Query v5** — server state / data fetching
- **Zustand** — auth state management
- **shadcn/ui + Radix UI** — component library
- **Tailwind CSS v4**
- **Recharts** — analytics charts
- **React Hook Form + Zod** — form validation
- **Axios** — HTTP client

---

## Prerequisites

- Node.js **v18+**
- npm **v9+** (comes with Node)
- A running backend API (default: `http://localhost:8000`)

---

## Setup

### 1. Clone the repository

```bash
git clone <repo-url>
cd vidyarthi-frontend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment

Create a `.env.local` file in the project root:

```env
VITE_API_URL=http://localhost:8000
```

Change the URL to point to your backend if it runs on a different host or port.

### 4. Start the development server

```bash
npm run dev
```

The app will be available at [http://localhost:3000](http://localhost:3000).

---

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server on port 3000 |
| `npm run build` | Type-check and build for production (`dist/`) |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |

---

## Project Structure

```
src/
├── api/            # Axios API calls per resource (auth, students, teachers, …)
├── components/
│   ├── admin/      # Admin-specific reusable components (dialogs, tables, …)
│   └── ui/         # shadcn/ui base components
├── layouts/        # Role-specific shell layouts (AdminLayout, TeacherLayout, StudentLayout)
├── lib/            # Utility helpers (cn, …)
├── pages/
│   ├── admin/      # Admin pages: Dashboard, Teachers, Students, Sections, Subjects, Assessments, AcademicYears
│   ├── auth/       # Login page
│   ├── student/    # Student pages: Dashboard, Assessments, Results
│   └── teacher/    # Teacher pages: Dashboard, Assessments, Sections
├── services/       # Higher-level API service wrappers
├── store/          # Zustand stores (authStore)
└── types/          # Shared TypeScript types
```

---

## Roles & Routes

| Role | Entry route | Features |
|---|---|---|
| Admin | `/admin` | Manage teachers, students, sections, subjects, assessments, academic years |
| Teacher | `/teacher` | View assigned sections, manage assessments |
| Student | `/student` | View dashboard, assessments, and results |

Unauthenticated users are redirected to `/login`. After login, users are automatically redirected to their role's home route.

---

## Production Build

```bash
npm run build
```

Output is placed in `dist/`. Serve it with any static file host or reverse proxy (nginx, Caddy, etc.). The build splits vendor chunks (React, TanStack Query, Recharts) for optimal caching.
