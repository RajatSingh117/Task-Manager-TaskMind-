# TaskMind — Team Task Manager

A React + Vite demo app for managing projects, tasks, team members, and analytics with role-based access.

## Features

- Authentication (login, signup, session persistence)
- Dashboard with stats, deadlines, and project progress
- Projects and tasks with admin CRUD
- Team directory and analytics views
- Settings saved to browser local storage
- Toast notifications for key actions
- Dark/light mode with Recharts analytics
- Interactive task drawer: click tasks to view details, update progress, log work, and track activity

## Environment variables

Copy `.env.example` to `.env` and set your values:

- `VITE_API_URL` — backend API base URL (used by the frontend)
- `MONGODB_URI` — MongoDB Atlas connection string (**backend only**; never expose in client builds)

## Quick start

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
npm run preview
```

## Demo credentials

- **Admin**: admin@example.com / password (Arjun Mehta)
- **Member**: member@example.com / password (Priya Sharma)

Admins can create projects and tasks. Members see only their assigned tasks and can update task status.
